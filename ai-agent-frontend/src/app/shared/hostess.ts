import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Aira, the air hostess avatar. Fills its container (use a sized, rounded wrapper). */
@Component({
  selector: 'app-hostess',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
  template: `
    <svg viewBox="0 0 64 64" role="img" aria-label="Aira, air hostess">
      <rect width="64" height="64" fill="#e0f2fe" />
      <path d="M10 64c2-13 11-17 22-17s20 4 22 17z" fill="#1e3a8a" />
      <path d="M26 48l6 9 6-9z" fill="#ef4444" />
      <rect x="28" y="40" width="8" height="9" fill="#f1c4a0" />
      <path d="M17 32c0-14 6-21 15-21s15 7 15 21c0 7-2 11-2 11H19s-2-4-2-11z" fill="#3b2a20" />
      <ellipse cx="32" cy="31" rx="11" ry="13" fill="#f8d5b5" />
      <path d="M20 25c1-5 5-8 12-8s11 3 12 8c-4-3-8-4-12-4s-8 1-12 4z" fill="#3b2a20" />
      <path d="M19 18c1-8 7-11 13-11s12 3 13 11z" fill="#1e3a8a" />
      <rect x="18" y="17" width="28" height="3" rx="1.5" fill="#ef4444" />
      <circle cx="27" cy="31" r="1.5" fill="#1f2937" />
      <circle cx="37" cy="31" r="1.5" fill="#1f2937" />
      <circle cx="24.5" cy="36" r="2" fill="#fda4af" opacity=".6" />
      <circle cx="39.5" cy="36" r="2" fill="#fda4af" opacity=".6" />
      <path d="M28 37.5q4 3.5 8 0" stroke="#be123c" stroke-width="1.6" fill="none" stroke-linecap="round" />
    </svg>
  `,
})
export class Hostess {}
