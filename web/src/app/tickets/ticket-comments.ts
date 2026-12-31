import { DatePipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

interface Comment {
  CommentId: number;
  Body: string;
  IsInternal: boolean;
  CreatedAt: string;
  AuthorName: string;
}

@Component({
  selector: 'app-ticket-comments',
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './ticket-comments.html',
})
export class TicketComments implements OnInit {
  readonly ticketId = input.required<number>();
  readonly isStaff = input(false);
  readonly closed = input(false);

  private http = inject(HttpClient);
  protected comments = signal<Comment[]>([]);
  protected error = signal('');
  protected busy = signal(false);

  protected form = inject(FormBuilder).nonNullable.group({
    body: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(2000)]],
    isInternal: [false],
  });

  private get url() {
    return `/api/tickets/${this.ticketId()}/comments`;
  }

  ngOnInit() {
    this.load();
  }

  submit() {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set('');
    this.http.post(this.url, this.form.getRawValue()).subscribe({
      next: () => {
        this.form.reset();
        this.busy.set(false);
        this.load();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.error?.error ?? 'Could not reach the server');
        this.busy.set(false);
      },
    });
  }

  private load() {
    this.http.get<Comment[]>(this.url).subscribe({
      next: (comments) => this.comments.set(comments),
      error: () => this.error.set('Could not load comments'),
    });
  }
}
