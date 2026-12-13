import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { I18n } from '../../../cor/i18n';
import { Button } from '../../../utl/frm/button/button';
import { Field } from '../../../utl/frm/field/field';
import { Input } from '../../../utl/frm/input/input';
import { Alert } from '../../../utl/uix/alert/alert';
import { Card } from '../../../utl/uix/card/card';
import { Icon } from '../../../utl/uix/icon/icon';
import { BseService } from '../bse.service';

@Component({
  selector: 'app-register-page',
  imports: [RouterLink, Card, Icon, Alert, Field, Input, Button],
  templateUrl: './register-page.html',
})
export class RegisterPage {
  protected readonly i18n = inject(I18n);
  private readonly bseService = inject(BseService);
  private readonly router = inject(Router);

  protected readonly tenantName = signal('');
  protected readonly tenantSlug = signal('');
  protected readonly firstName = signal('');
  protected readonly lastName = signal('');
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly error = signal<string | null>(null);
  protected readonly submitting = signal(false);
  private saving = false;

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    if (this.saving || this.submitting()) return;
    if (
      !this.tenantName().trim() ||
      !this.tenantSlug().trim() ||
      !this.firstName().trim() ||
      !this.lastName().trim() ||
      !this.email().trim() ||
      this.password().length < 6
    ) {
      this.error.set(this.i18n.t('auth.validation.registerRequired'));
      return;
    }
    this.saving = true;
    this.submitting.set(true);
    this.error.set(null);
    try {
      await this.bseService.registerTenant({
        tenant_name: this.tenantName(),
        tenant_slug: this.tenantSlug(),
        first_name: this.firstName(),
        last_name: this.lastName(),
        email: this.email(),
        password: this.password(),
      });
      void this.router.navigateByUrl('/task', { replaceUrl: true });
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : this.i18n.t('error.generic'));
    } finally {
      this.saving = false;
      this.submitting.set(false);
    }
  }
}
