export interface Flight {
  flightId: string;
  airline: string;
  source: string;
  destination: string;
  date: string;
  departure: string;
  price: number;
}

export type SeatType = 'standard' | 'premium' | 'exit';

export interface Seat {
  number: string;
  type: SeatType;
  extraFee: number;
  available: boolean;
}

export interface FlightSearchParams {
  from: string;
  to: string;
  date: string;
}

export interface BookingRequest {
  flightId: string;
  passenger: string;
  email: string;
  seats: string[];
}

export interface Booking {
  bookingRef: string;
  flightId: string;
  passenger: string;
  email: string;
  seats: string[];
  totalPrice: number;
}

export interface ApiErrorBody {
  error?: string;
}
