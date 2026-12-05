import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../api-base-url';
import { Booking, BookingRequest, Flight, FlightSearchParams, Seat } from '../models/booking.model';

@Injectable({ providedIn: 'root' })
export class FlightApiService {
  private readonly http = inject(HttpClient);
  private readonly api = `${inject(API_BASE_URL)}/api`;

  searchFlights({ from, to, date }: FlightSearchParams): Observable<Flight[]> {
    const params = new HttpParams().set('from', from).set('to', to).set('date', date);
    return this.http.get<Flight[]>(`${this.api}/flights`, { params });
  }

  getSeats(flightId: string): Observable<Seat[]> {
    return this.http.get<Seat[]>(`${this.api}/flights/${encodeURIComponent(flightId)}/seats`);
  }

  book(request: BookingRequest): Observable<Booking> {
    return this.http.post<Booking>(`${this.api}/bookings`, request);
  }
}
