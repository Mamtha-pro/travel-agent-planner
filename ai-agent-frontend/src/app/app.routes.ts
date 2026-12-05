import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Chat',
    loadComponent: () => import('./features/chat/chat-page').then((m) => m.ChatPage),
  },
  {
    path: 'book',
    title: 'Book a flight',
    loadComponent: () => import('./features/booking/booking-page').then((m) => m.BookingPage),
  },
  { path: '**', redirectTo: '' },
];
