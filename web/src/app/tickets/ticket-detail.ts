import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, filter, forkJoin, switchMap, take } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { TicketComments } from './ticket-comments';
import { TicketHistory } from './ticket-history';
import { Category, Staff, Ticket, TicketService, isOverdue } from './ticket.service';

// Mirrors the API's rules, which are what actually enforce them.
const ACTIONS: Record<Ticket['Status'], { label: string; to: Ticket['Status'] }[]> = {
  Open: [{ label: 'Start progress', to: 'InProgress' }],
  InProgress: [{ label: 'Resolve', to: 'Resolved' }],
  Resolved: [
    { label: 'Close', to: 'Closed' },
    { label: 'Reopen', to: 'InProgress' },
  ],
  Closed: [],
};

@Component({
  selector: 'app-ticket-detail',
  imports: [DatePipe, RouterLink, TicketComments, TicketHistory],
  templateUrl: './ticket-detail.html',
})
export class TicketDetail {
  protected readonly isOverdue = isOverdue;
  private tickets = inject(TicketService);
  private auth = inject(AuthService);
  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  protected ticket = signal<Ticket | null>(null);
  protected categories = signal<Category[]>([]);
  protected staff = signal<Staff[]>([]);
  protected error = signal('');
  protected busy = signal(false);

  protected isStaff = computed(() => ['Agent', 'Admin'].includes(this.auth.user()?.role ?? ''));
  protected actions = computed(() => ACTIONS[this.ticket()?.Status ?? 'Closed']);
  protected category = computed(
    () => this.categories().find((c) => c.CategoryId === this.ticket()?.CategoryId)?.Name ?? '',
  );

  constructor() {
    this.load();
    this.tickets.categories().subscribe((categories) => this.categories.set(categories));

    // The user may still be loading after a page refresh, so wait for the role.
    toObservable(this.auth.user)
      .pipe(
        filter((user) => user !== null),
        take(1),
        filter((user) => user.role !== 'Requester'),
        switchMap(() => forkJoin([this.tickets.staff('Agent'), this.tickets.staff('Admin')])),
      )
      .subscribe(([agents, admins]) => this.staff.set([...agents, ...admins]));
  }

  assign(value: string) {
    this.update(this.tickets.assign(this.id, Number(value)));
  }

  setStatus(status: Ticket['Status']) {
    this.update(this.tickets.setStatus(this.id, status));
  }

  private load() {
    this.tickets.get(this.id).subscribe({
      next: (ticket) => this.ticket.set(ticket),
      error: (err: HttpErrorResponse) => this.showError(err),
    });
  }

  private update(request: Observable<Ticket>) {
    this.busy.set(true);
    this.error.set('');
    request.subscribe({
      next: (ticket) => {
        this.ticket.set(ticket);
        this.busy.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.showError(err);
        this.busy.set(false);
        this.load(); // show the latest version, in case someone else changed it
      },
    });
  }

  private showError(err: HttpErrorResponse) {
    this.error.set(err.error?.error ?? 'Could not reach the server');
  }
}
