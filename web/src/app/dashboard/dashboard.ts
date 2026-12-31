import { DecimalPipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface DashboardData {
  byStatus: { Status: string; Total: number }[];
  overdue: number;
  avgResolutionHours: number | null;
  workload: { Name: string; Total: number }[];
}

@Component({
  selector: 'app-dashboard',
  imports: [DecimalPipe, RouterLink],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  protected data = signal<DashboardData | null>(null);
  protected error = signal('');

  constructor() {
    inject(HttpClient)
      .get<DashboardData>('/api/dashboard')
      .subscribe({
        next: (data) => this.data.set(data),
        error: (err: HttpErrorResponse) => this.error.set(err.error?.error ?? 'Could not reach the server'),
      });
  }

  protected count(data: DashboardData, status: string) {
    return data.byStatus.find((s) => s.Status === status)?.Total ?? 0;
  }

  // Bar width relative to the busiest person.
  protected width(data: DashboardData, total: number) {
    return (total / Math.max(...data.workload.map((w) => w.Total))) * 100;
  }
}
