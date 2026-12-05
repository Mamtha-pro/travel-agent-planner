import { ChangeDetectionStrategy, Component, computed, inject, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSliderModule } from '@angular/material/slider';
import { startWith } from 'rxjs';
import { BudgetPreset, TravelStyle } from '../../../core/models/app-config.model';
import { ConfigService } from '../../../core/services/config.service';
import { InrPipe, formatInr } from '../../../shared/inr.pipe';

/** Indicative share of the total budget per category, by travel style. */
const SPLITS: Record<TravelStyle, { flights: number; stay: number; other: number }> = {
  budget: { flights: 0.45, stay: 0.35, other: 0.2 },
  comfort: { flights: 0.35, stay: 0.45, other: 0.2 },
  luxury: { flights: 0.25, stay: 0.6, other: 0.15 },
};

@Component({
  selector: 'app-budget-planner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSliderModule,
    InrPipe,
  ],
  templateUrl: './budget-planner.html',
  styleUrl: './budget-planner.scss',
})
export class BudgetPlanner {
  /** Emits the natural-language prompt to send to the agent. */
  readonly plan = output<string>();
  readonly closePlanner = output<void>();

  protected readonly config = computed(() => this.configService.config()!);
  private readonly configService = inject(ConfigService);

  protected readonly form = inject(NonNullableFormBuilder).group({
    from: [this.configService.config()!.origin, Validators.required],
    to: [this.configService.config()!.destinations[0]?.name ?? '', Validators.required],
    date: [this.configService.config()!.travelDate, Validators.required],
    nights: [3, [Validators.required, Validators.min(1), Validators.max(30)]],
    travellers: [2, [Validators.required, Validators.min(1), Validators.max(9)]],
    budget: [25000],
    style: ['comfort' as TravelStyle],
  });

  protected readonly selectedPreset = signal<BudgetPreset | null>(null);
  private readonly value = toSignal(this.form.valueChanges.pipe(startWith(this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });

  protected readonly breakdown = computed(() => {
    const v = this.value();
    const budget = v.budget ?? 25000;
    const nights = Math.max(1, Math.round(Number(v.nights) || 1));
    const travellers = Math.max(1, Math.round(Number(v.travellers) || 1));
    const rooms = Math.ceil(travellers / 2);
    const split = SPLITS[v.style ?? 'comfort'];
    const flights = budget * split.flights;
    const stay = budget * split.stay;
    const other = budget * split.other;
    return {
      budget,
      nights,
      travellers,
      rooms,
      perTicket: flights / travellers,
      perNight: Math.floor(stay / nights / rooms / 100) * 100,
      perDay: other / (nights + 1),
      rows: [
        { icon: '✈️', label: 'Flights', amount: flights, hint: `≈ ${formatInr(flights / travellers)} per ticket`, color: '#0ea5e9' },
        {
          icon: '🏨',
          label: 'Stay',
          amount: stay,
          hint: `Hotels up to ≈ ${formatInr(Math.floor(stay / nights / rooms / 100) * 100)} / night`,
          color: '#8b5cf6',
        },
        { icon: '🍽️', label: 'Food & local', amount: other, hint: `≈ ${formatInr(other / (nights + 1))} per day`, color: '#f59e0b' },
      ].map((r) => ({ ...r, percent: Math.round((r.amount / budget) * 100) })),
    };
  });

  protected applyPreset(preset: BudgetPreset): void {
    this.selectedPreset.set(preset);
    this.form.patchValue({
      to: preset.destination,
      nights: preset.nights,
      travellers: preset.travellers,
      budget: preset.budget,
      style: preset.style,
    });
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { from, to, date, style } = this.form.getRawValue();
    const p = this.breakdown();
    const who = `${p.travellers} traveller${p.travellers > 1 ? 's' : ''}`;
    const rooms = `${p.rooms} room${p.rooms > 1 ? 's' : ''}`;
    const nights = `${p.nights} night${p.nights > 1 ? 's' : ''}`;
    this.plan.emit(
      `Plan a ${p.nights}-night ${style} trip from ${from.trim()} to ${to.trim()}, departing on ${date}, for ${who} with a total budget of ${formatInr(p.budget)}.
1. Search flights from ${from.trim()} to ${to.trim()} on ${date} and pick the best value (fare × ${p.travellers}).
2. Find hotels in ${to.trim()} up to about ${formatInr(p.perNight)} per night (${rooms} × ${nights}).
3. Check the weather forecast for ${to.trim()} on ${date}.
4. Give me a cost breakdown table, the remaining budget, and alternatives if it doesn't fit.`,
    );
  }
}
