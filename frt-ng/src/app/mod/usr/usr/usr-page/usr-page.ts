import { Component, computed, inject, signal } from '@angular/core';
import { injectMutation, injectQuery } from '@tanstack/angular-query-experimental';
import { AuthStore } from '../../../../cor/auth';
import { I18n } from '../../../../cor/i18n';
import { Button } from '../../../../utl/frm/button/button';
import { Field } from '../../../../utl/frm/field/field';
import { Input } from '../../../../utl/frm/input/input';
import { Alert } from '../../../../utl/uix/alert/alert';
import { Badge } from '../../../../utl/uix/badge/badge';
import { Card } from '../../../../utl/uix/card/card';
import { DetailField } from '../../../../utl/uix/detail-field/detail-field';
import { Loading } from '../../../../utl/uix/loading/loading';
import { USER_QUERY_KEYS, UsrService } from '../usr.service';

@Component({
  selector: 'app-usr-page',
  imports: [Card, DetailField, Badge, Alert, Field, Input, Button, Loading],
  templateUrl: './usr-page.html',
})
export class UsrPage {
  protected readonly i18n = inject(I18n);
  private readonly auth = inject(AuthStore);
  private readonly svc = inject(UsrService);

  protected readonly userId = computed(() => this.auth.session()?.user.id ?? '');
  protected readonly password = signal('');
  protected readonly error = signal<string | null>(null);
  protected readonly saved = signal(false);

  protected readonly detailQuery = injectQuery(() => {
    const id = this.userId();
    return {
      queryKey: USER_QUERY_KEYS.detail(id, true),
      queryFn: () => this.svc.detailUser(id, true),
      enabled: Boolean(id),
    };
  });

  protected readonly updateMut = injectMutation(() => ({
    mutationFn: (payload: { password: string }) => this.svc.updateUser(this.userId(), payload),
  }));

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    const id = this.userId();
    if (!id || this.updateMut.isPending()) return;
    this.error.set(null);
    this.saved.set(false);
    if (this.password().length < 6) {
      this.error.set(this.i18n.t('user.validation.passwordMin'));
      return;
    }
    try {
      await this.updateMut.mutateAsync({ password: this.password() });
      this.password.set('');
      this.saved.set(true);
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : this.i18n.t('error.generic'));
    }
  }
}
