import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStore } from '../../../../cor/auth';
import { ENV } from '../../../../cor/env';
import { I18n } from '../../../../cor/i18n';
import { Icon } from '../../../uix/icon/icon';

@Component({
  selector: 'app-sidebar',
  imports: [NgTemplateOutlet, RouterLink, RouterLinkActive, Icon],
  host: { class: 'contents' },
  templateUrl: './sidebar.html',
})
export class Sidebar {
  readonly open = input(true);
  readonly mobileOpen = input(false);
  readonly closeMobile = output<void>();

  protected readonly i18n = inject(I18n);
  private readonly auth = inject(AuthStore);
  protected readonly role = computed(() => this.auth.session()?.user.role);
  protected readonly apiBaseUrl = ENV.apiBaseUrl;
}
