import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Ticket {
  TicketId: number;
  Title: string;
  Description: string;
  CategoryId: number;
  Priority: Priority;
  Status: 'Open' | 'InProgress' | 'Resolved' | 'Closed';
  CreatedAt: string;
}

export interface Category {
  CategoryId: number;
  Name: string;
}

export interface NewTicket {
  title: string;
  description: string;
  categoryId: number;
  priority: Priority;
}

@Injectable({ providedIn: 'root' })
export class TicketService {
  private http = inject(HttpClient);

  list() {
    return this.http.get<Ticket[]>('/api/tickets');
  }

  create(ticket: NewTicket) {
    return this.http.post<Ticket>('/api/tickets', ticket);
  }

  categories() {
    return this.http.get<Category[]>('/api/categories');
  }
}
