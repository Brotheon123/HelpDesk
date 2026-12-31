import { DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnChanges, inject, input, signal } from '@angular/core';
import { Ticket } from './ticket.service';

interface Entry {
  HistoryId: number;
  Field: 'Status' | 'Assignee';
  OldValue: string | null;
  NewValue: string;
  ChangedAt: string;
  ChangedBy: string;
}

@Component({
  selector: 'app-ticket-history',
  imports: [DatePipe],
  templateUrl: './ticket-history.html',
})
export class TicketHistory implements OnChanges {
  readonly ticket = input.required<Ticket>();

  private http = inject(HttpClient);
  protected entries = signal<Entry[]>([]);
  protected error = signal('');

  // Runs on first display and again each time the ticket is updated.
  ngOnChanges() {
    this.http.get<Entry[]>(`/api/tickets/${this.ticket().TicketId}/history`).subscribe({
      next: (entries) => {
        this.entries.set(entries);
        this.error.set('');
      },
      error: () => this.error.set('Could not load history'),
    });
  }

  protected label(value: string | null) {
    return value === 'InProgress' ? 'In Progress' : (value ?? 'Unassigned');
  }
}
