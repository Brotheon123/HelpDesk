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
  AssigneeId: number | null;
  CreatedAt: string;
  UpdatedAt: string;
  DueAt: string;
}

// Resolved and closed tickets are never shown as overdue.
export function isOverdue(ticket: Ticket) {
  return (ticket.Status === 'Open' || ticket.Status === 'InProgress') && Date.parse(ticket.DueAt) < Date.now();
}

export interface Staff {
  UserId: number;
  DisplayName: string;
  Role: 'Agent' | 'Admin';
}

export interface TicketPage {
  items: Ticket[];
  total: number;
  page: number;
  pageSize: number;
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

  list(params: Record<string, string | number | boolean>) {
    return this.http.get<TicketPage>('/api/tickets', { params });
  }

  get(id: number) {
    return this.http.get<Ticket>(`/api/tickets/${id}`);
  }

  staff(role: Staff['Role']) {
    return this.http.get<Staff[]>('/api/users', { params: { role } });
  }

  assign(id: number, assigneeId: number) {
    return this.http.patch<Ticket>(`/api/tickets/${id}/assignee`, { assigneeId });
  }

  setStatus(id: number, status: Ticket['Status']) {
    return this.http.patch<Ticket>(`/api/tickets/${id}/status`, { status });
  }

  create(ticket: NewTicket) {
    return this.http.post<Ticket>('/api/tickets', ticket);
  }

  categories() {
    return this.http.get<Category[]>('/api/categories');
  }
}
