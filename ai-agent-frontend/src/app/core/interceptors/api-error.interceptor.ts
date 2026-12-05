import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiErrorBody } from '../models/booking.model';

/** Converts any HTTP failure into an Error whose message is safe to show to the user. */
export const apiErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse)) {
        return throwError(() => err);
      }
      if (err.status === 0) {
        return throwError(() => new Error('Network error — is the server running?'));
      }
      const body = err.error as ApiErrorBody | string | null;
      const detail = typeof body === 'string' ? body : body?.error;
      return throwError(() => new Error(detail || `Request failed (${err.status})`));
    }),
  );
