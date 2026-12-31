import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './auth/auth.service';

@Component({
  imports: [RouterLink, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected auth = inject(AuthService);

  constructor() {
    // Restore the signed-in user after a page refresh.
    if (this.auth.token) this.auth.loadUser().subscribe({ error: () => {} });
  }
}
