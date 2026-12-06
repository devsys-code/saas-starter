import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../cor/ser/auth.service';
import { AccountInfoModal, ChangePasswordModal } from './lyt/account-modals';
import { AdminHeader } from './lyt/header';
import { AdminSidebar } from './lyt/sidebar';

const readInitialSidebar = (): boolean => {
  try {
    return localStorage.getItem('crud_sidebar') !== 'false';
  } catch {
    return true;
  }
};

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, AdminHeader, AdminSidebar, AccountInfoModal, ChangePasswordModal],
  template: `
    <div class="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
      <app-admin-header
        [sidebarOpen]="sidebarOpen()"
        (toggleSidebar)="toggleSidebar()"
        (openAccountInfo)="infoModalOpen.set(true)"
        (openChangePassword)="passwordModalOpen.set(true)"
      />
      <div class="relative flex min-h-0 flex-1">
        <app-admin-sidebar
          [open]="sidebarOpen()"
          [mobileOpen]="mobileMenuOpen()"
          (closeMobile)="mobileMenuOpen.set(false)"
        />
        <main class="global-scroll min-w-0 flex-1 overflow-y-auto p-1.5 sm:p-2">
          <router-outlet />
        </main>
      </div>

      @if (auth.user(); as user) {
        <app-account-info-modal
          [open]="infoModalOpen()"
          [user]="user"
          (closed)="infoModalOpen.set(false)"
        />
        <app-change-password-modal
          [open]="passwordModalOpen()"
          [user]="user"
          (closed)="passwordModalOpen.set(false)"
        />
      }
    </div>
  `,
})
export class Shell {
  readonly auth = inject(AuthService);
  protected readonly sidebarOpen = signal(readInitialSidebar());
  protected readonly mobileMenuOpen = signal(false);
  protected readonly infoModalOpen = signal(false);
  protected readonly passwordModalOpen = signal(false);

  protected toggleSidebar(): void {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      this.mobileMenuOpen.update((prev) => !prev);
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
