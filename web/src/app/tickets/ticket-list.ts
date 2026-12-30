import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Ticket, TicketService } from './ticket.service';

@Component({
  selector: 'app-ticket-list',
  imports: [DatePipe, RouterLink],
  templateUrl: './ticket-list.html',
})
export class TicketList {
  protected tickets = signal<Ticket[] | null>(null);
  protected error = signal('');

  constructor() {
    inject(TicketService)
      .list()
      .subscribe({
        next: (tickets) => this.tickets.set(tickets),
        error: () => this.error.set('Could not load tickets'),
      });
  }
}
