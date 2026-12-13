import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from '../header/header';
import { Main } from '../main/main';
import { Sidebar } from '../sidebar/sidebar';

function readSidebarState(): boolean {
  try {
    return localStorage.getItem('crud_sidebar') !== 'false';
  } catch {
    return true;
  }
}

@Component({
  selector: 'app-page-layout',
  imports: [RouterOutlet, Header, Sidebar, Main],
  templateUrl: './page.html',
})
export class Page {
  protected readonly sidebarOpen = signal(readSidebarState());
  protected readonly mobileMenuOpen = signal(false);

  protected toggleSidebar(): void {
    if (window.innerWidth < 768) {
      this.mobileMenuOpen.update((v) => !v);
      return;
    }
    const next = !this.sidebarOpen();
    this.sidebarOpen.set(next);
    try {
      localStorage.setItem('crud_sidebar', String(next));
    } catch {
      // Ignorar
    }
  }
}
