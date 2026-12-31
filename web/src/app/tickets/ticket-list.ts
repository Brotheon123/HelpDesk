import { DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject, catchError, debounceTime, map, merge, of, switchMap, tap } from 'rxjs';
import { TicketPage, TicketService, isOverdue } from './ticket.service';

@Component({
  selector: 'app-ticket-list',
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
  templateUrl: './ticket-list.html',
})
export class TicketList {
  private service = inject(TicketService);
  protected readonly isOverdue = isOverdue;
  private page = 1;
  private pageChanges = new Subject<void>();

  protected filters = inject(FormBuilder).nonNullable.group({
    search: [''],
    status: [''],
    priority: [''],
    categoryId: [''],
    overdue: [false],
    sort: ['newest'],
  });
  protected categories = toSignal(this.service.categories().pipe(catchError(() => of([]))), { initialValue: [] });
  protected result = signal<TicketPage | null>(null);
  protected error = signal('');
  protected pages = computed(() => {
    const r = this.result();
    return r ? Math.max(1, Math.ceil(r.total / r.pageSize)) : 1;
  });

  constructor() {
    // Changing a filter goes back to page 1. Waiting briefly avoids a request per keystroke.
    const filterChanges = this.filters.valueChanges.pipe(
      debounceTime(300),
      tap(() => (this.page = 1)),
      map(() => undefined),
    );

    // switchMap drops older requests, so slow responses cannot overwrite newer ones.
    merge(of(undefined), filterChanges, this.pageChanges)
      .pipe(
        switchMap(() =>
          this.service.list({ ...this.filters.getRawValue(), page: this.page }).pipe(catchError(() => of(null))),
        ),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((result) => {
        this.error.set(result ? '' : 'Could not load tickets');
        if (result) this.result.set(result);
      });
  }

  goTo(page: number) {
    this.page = page;
    this.pageChanges.next();
  }
}
