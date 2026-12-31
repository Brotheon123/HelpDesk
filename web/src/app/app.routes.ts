import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';
import { Login } from './auth/login';
import { Register } from './auth/register';
import { NewTicket } from './tickets/new-ticket';
import { TicketDetail } from './tickets/ticket-detail';
import { TicketList } from './tickets/ticket-list';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: '', component: TicketList, canActivate: [authGuard] },
  { path: 'tickets/new', component: NewTicket, canActivate: [authGuard] },
  { path: 'tickets/:id', component: TicketDetail, canActivate: [authGuard] },
  { path: '**', redirectTo: '' },
];
