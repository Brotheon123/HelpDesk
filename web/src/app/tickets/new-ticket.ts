import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Category, Priority, TicketService } from './ticket.service';

@Component({
  selector: 'app-new-ticket',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './new-ticket.html',
})
export class NewTicket {
  private tickets = inject(TicketService);
  private router = inject(Router);

  protected readonly priorities: Priority[] = ['Low', 'Medium', 'High', 'Urgent'];
  protected categories = signal<Category[]>([]);
  protected error = signal('');
  protected busy = signal(false);

  protected form = inject(FormBuilder).nonNullable.group({
    title: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
    description: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(5000)]],
    categoryId: [0, Validators.min(1)],
    priority: ['Medium' as Priority],
  });

  constructor() {
    this.tickets.categories().subscribe({
      next: (categories) => this.categories.set(categories),
      error: () => this.error.set('Could not load categories'),
    });
  }

  submit() {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set('');
    this.tickets.create(this.form.getRawValue()).subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: (err: HttpErrorResponse) => {
        this.error.set(err.error?.error ?? 'Could not reach the server');
        this.busy.set(false);
      },
    });
  }
}
