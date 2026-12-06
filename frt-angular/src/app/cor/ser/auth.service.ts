import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, map, Observable, of, take } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { AuthTokens, SafeUser } from './models';

const ACCESS_KEY = 'app_access_token';
const REFRESH_KEY = 'app_refresh_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = new HttpClient(inject(HttpBackend));
  readonly user = signal<SafeUser | null>(null);
  readonly accessToken = signal<string | null>(localStorage.getItem(ACCESS_KEY));
  readonly ready = signal(false);
  readonly isLoading = computed(() => !this.ready());

  constructor() {
    const token = this.accessToken();
    if (!token) {
      this.ready.set(true);
      return;
    }
    this.http.get<SafeUser>(`${environment.apiUrl}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    }).subscribe({
      next: (user) => {
        this.user.set(user);
        this.ready.set(true);
      },
      error: () => {
        this.clear();
        this.ready.set(true);
      },
    });
  }

  whenReady(): Observable<SafeUser | null> {
    if (this.ready()) return of(this.user());
    return toObservable(this.ready).pipe(
      filter((value) => value),
      take(1),
      map(() => this.user()),
    );
  }

  login(email: string, password: string): Observable<AuthTokens> {
    return new Observable((subscriber) => {
      this.http
        .post<AuthTokens>(`${environment.apiUrl}/auth/login`, {
          email: email.trim(),
          password,
        })
        .subscribe({
          next: (tokens) => {
            this.setTokens(tokens);
            this.http
              .get<SafeUser>(`${environment.apiUrl}/auth/me`, {
                headers: { Authorization: `Bearer ${tokens.accessToken}` },
              })
              .subscribe({
                next: (user) => {
                  this.user.set(user);
                  subscriber.next(tokens);
                  subscriber.complete();
                },
                error: (error: unknown) => subscriber.error(error),
              });
          },
          error: (error: unknown) => subscriber.error(error),
        });
    });
  }

  logout(): void {
    const refresh = localStorage.getItem(REFRESH_KEY);
    if (refresh) {
      this.http
        .post(`${environment.apiUrl}/auth/logout`, { refresh_token: refresh })
        .subscribe({ error: () => undefined });
    }
    this.clear();
  }

  setTokens(tokens: Pick<AuthTokens, 'accessToken' | 'refreshToken'>): void {
    localStorage.setItem(ACCESS_KEY, tokens.accessToken);
    localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
    this.accessToken.set(tokens.accessToken);
  }

  clear(): void {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    this.accessToken.set(null);
    this.user.set(null);
  }
}
