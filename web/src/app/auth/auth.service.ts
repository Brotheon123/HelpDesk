import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

export interface User {
  userId: number;
  email: string;
  displayName: string;
  role: 'Requester' | 'Agent' | 'Admin';
}

const KEY = 'helpdesk_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly user = signal<User | null>(null);

  // sessionStorage clears when the tab closes. Scripts on the page can still read it.
  get token() {
    return sessionStorage.getItem(KEY);
  }

  login(email: string, password: string) {
    return this.http.post<{ token: string; user: User }>('/api/auth/login', { email, password }).pipe(
      tap((res) => {
        sessionStorage.setItem(KEY, res.token);
        this.user.set(res.user);
      }),
    );
  }

  register(displayName: string, email: string, password: string) {
    return this.http.post<User>('/api/auth/register', { displayName, email, password });
  }

  loadUser() {
    return this.http.get<User>('/api/auth/me').pipe(tap((user) => this.user.set(user)));
  }

  logout() {
    sessionStorage.removeItem(KEY);
    this.user.set(null);
    this.router.navigateByUrl('/login');
  }
}
