import { Component, inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';

// Placeholder until the ticket list is built.
@Component({
  selector: 'app-home',
  template: `
    @if (auth.user(); as user) {
      <h1>Welcome, {{ user.displayName }}</h1>
      <p>Role: {{ user.role }}</p>
      <button type="button" (click)="auth.logout()">Sign out</button>
    } @else {
      <p>Loading...</p>
    }
  `,
})
export class Home {
  protected auth = inject(AuthService);

  constructor() {
    this.auth.loadUser().subscribe();
  }
}
