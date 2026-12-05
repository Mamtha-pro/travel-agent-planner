import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Seat } from '../../../core/models/booking.model';

interface SeatRow {
  row: number;
  left: Seat[];
  right: Seat[];
}

@Component({
  selector: 'app-seat-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './seat-map.html',
  styleUrl: './seat-map.scss',
})
export class SeatMap {
  readonly seats = input.required<Seat[]>();
  readonly selected = input.required<string[]>();
  readonly toggle = output<string>();

  protected readonly rows = computed<SeatRow[]>(() => {
    const byRow = new Map<number, Seat[]>();
    for (const seat of this.seats()) {
      const row = parseInt(seat.number, 10);
      byRow.set(row, [...(byRow.get(row) ?? []), seat]);
    }
    return [...byRow.entries()]
      .sort(([a], [b]) => a - b)
      .map(([row, seats]) => {
        const sorted = seats.sort((a, b) => a.number.localeCompare(b.number));
        return { row, left: sorted.slice(0, 3), right: sorted.slice(3) };
      });
  });

  protected isSelected(seat: Seat): boolean {
    return this.selected().includes(seat.number);
  }

  protected title(seat: Seat): string {
    return seat.extraFee ? `${seat.number} (+₹${seat.extraFee.toLocaleString('en-IN')})` : seat.number;
  }

  protected letter(seat: Seat): string {
    return seat.number.slice(-1);
  }
}
