import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { Booking, Flight, Seat } from '../../core/models/booking.model';
import { ChatStore } from '../../core/services/chat-store';
import { ConfigService } from '../../core/services/config.service';
import { FlightApiService } from '../../core/services/flight-api.service';
import { Hostess } from '../../shared/hostess';
import { InrPipe, formatInr } from '../../shared/inr.pipe';
import { SeatMap } from './seat-map/seat-map';

type Step = 0 | 1 | 2 | 3 | 4;

@Component({
  selector: 'app-booking-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSelectModule,
    MatStepperModule,
    MatToolbarModule,
    Hostess,
    InrPipe,
    SeatMap,
  ],
  templateUrl: './booking-page.html',
  styleUrl: './booking-page.scss',
})
export class BookingPage {
  private readonly api = inject(FlightApiService);
  private readonly chat = inject(ChatStore);
  private readonly router = inject(Router);
  private readonly config = inject(ConfigService).config()!;
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly cities = [this.config.origin, ...this.config.destinations.map((d) => d.name)];
  protected readonly stepNames = ['Route', 'Flight', 'Seats', 'Passenger', 'Done'];

  protected readonly routeForm = this.fb.group({
    from: [this.config.origin, Validators.required],
    to: [this.config.destinations[0]?.name ?? '', Validators.required],
    date: [this.config.travelDate, Validators.required],
    pax: [1, [Validators.required, Validators.min(1), Validators.max(6)]],
  });
  protected readonly passengerForm = this.fb.group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    email: ['', Validators.email],
  });

  protected readonly step = signal<Step>(0);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly flights = signal<Flight[]>([]);
  protected readonly flight = signal<Flight | null>(null);
  protected readonly seats = signal<Seat[]>([]);
  protected readonly selected = signal<string[]>([]);
  protected readonly booking = signal<Booking | null>(null);
  private readonly pax = signal(1);

  protected readonly total = computed(() => {
    const flight = this.flight();
    if (!flight) {
      return 0;
    }
    return this.selected().reduce(
      (sum, n) => sum + flight.price + (this.seats().find((s) => s.number === n)?.extraFee ?? 0),
      0,
    );
  });
  protected readonly seatsReady = computed(() => this.selected().length === this.pax());

  protected readonly say = computed(() => {
    switch (this.step()) {
      case 0:
        return 'Welcome aboard! Tell me where you are flying from and to.';
      case 1:
        return this.flights().length
          ? `I found ${this.flights().length} flight(s). Pick the one you like!`
          : "Sorry, I couldn't find flights for that.";
      case 2:
        return this.seatsReady()
          ? 'Lovely choice! Shall we continue?'
          : `Please choose ${this.pax()} seat(s) — ${this.pax() - this.selected().length} to go.`;
      case 3:
        return 'Almost there! Who is travelling?';
      default:
        return 'Your booking is confirmed. Have a wonderful flight! ✈️';
    }
  });

  protected goTo(step: Step): void {
    this.error.set(null);
    this.step.set(step);
  }

  protected searchFlights(): void {
    const { from, to, date, pax } = this.routeForm.getRawValue();
    if (from === to) {
      return this.error.set('Origin and destination must be different.');
    }
    if (!date) {
      return this.error.set('Please pick a travel date.');
    }
    this.pax.set(Math.min(6, Math.max(1, Math.round(Number(pax)) || 1)));
    this.run(this.api.searchFlights({ from, to, date }), (flights) => {
      this.flights.set(flights);
      this.goTo(1);
    });
  }

  protected selectFlight(flight: Flight): void {
    this.run(this.api.getSeats(flight.flightId), (seats) => {
      this.flight.set(flight);
      this.seats.set(seats);
      this.selected.set([]);
      this.goTo(2);
    });
  }

  protected toggleSeat(number: string): void {
    this.selected.update((current) => {
      if (current.includes(number)) {
        return current.filter((n) => n !== number);
      }
      // At capacity: the oldest pick is replaced
      return current.length < this.pax() ? [...current, number] : [...current.slice(1), number];
    });
  }

  protected confirm(): void {
    const flight = this.flight();
    if (!flight) {
      return;
    }
    if (this.passengerForm.invalid) {
      this.passengerForm.markAllAsTouched();
      return this.error.set(
        this.passengerForm.controls.name.invalid ? 'Please enter the passenger name.' : 'Please enter a valid email.',
      );
    }
    const { name, email } = this.passengerForm.getRawValue();
    this.run(
      this.api.book({ flightId: flight.flightId, passenger: name.trim(), email: email.trim(), seats: this.selected() }),
      (booking) => {
        this.booking.set(booking);
        this.chat.addAgentMessage(this.confirmationMessage(flight, booking));
        this.goTo(4);
      },
      () => {
        // A seat may have been taken meanwhile: refresh the map and drop stale picks
        this.api.getSeats(flight.flightId).subscribe({
          next: (seats) => {
            this.seats.set(seats);
            const free = new Set(seats.filter((s) => s.available).map((s) => s.number));
            this.selected.update((current) => current.filter((n) => free.has(n)));
          },
        });
      },
    );
  }

  protected done(): void {
    void this.router.navigateByUrl('/');
  }

  private run<T>(
    request: Observable<T>,
    onSuccess: (value: T) => void,
    onError?: () => void,
  ): void {
    this.error.set(null);
    this.loading.set(true);
    request.subscribe({
      next: (value) => {
        this.loading.set(false);
        onSuccess(value);
      },
      error: (err: Error) => {
        this.loading.set(false);
        this.error.set(err.message);
        onError?.();
      },
    });
  }

  private confirmationMessage(f: Flight, b: Booking): string {
    return `✅ **Flight booked!**\n\n- Reference: **${b.bookingRef}**\n- Flight: ${f.airline} ${b.flightId}, ${f.source} → ${f.destination}, ${f.date} ${f.departure}\n- Passenger: ${b.passenger}\n- Seats: ${b.seats.join(', ')}\n- Total: ${formatInr(b.totalPrice)}\n\nWant me to find a hotel and check the weather for your trip?`;
  }
}
