import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { API_BASE_URL } from '../api-base-url';
import { AppConfig } from '../models/app-config.model';

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  readonly config = signal<AppConfig | null>(null);
  readonly error = signal<string | null>(null);

  load(): void {
    this.error.set(null);
    this.http.get<AppConfig>(`${this.baseUrl}/api/config`).subscribe({
      next: (config) => {
        this.config.set(config);
        document.title = `${config.appName} · ${config.tagline}`;
      },
      error: (err: Error) => this.error.set(err.message),
    });
  }
}
