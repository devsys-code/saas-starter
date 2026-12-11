import { effect, Injectable, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark';
const STORAGE_KEY = 'app_theme';

function readInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // ignore
  }
  return 'light';
}

@Injectable({ providedIn: 'root' })
export class Theme {
  private readonly _mode = signal<ThemeMode>(readInitialTheme());
  readonly mode = this._mode.asReadonly();

  constructor() {
    effect(() => {
      const current = this._mode();
      document.documentElement.classList.toggle('dark', current === 'dark');
      try {
        localStorage.setItem(STORAGE_KEY, current);
      } catch {
        // ignore
      }
    });
  }

  toggle(): void {
    this._mode.update((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }
}
