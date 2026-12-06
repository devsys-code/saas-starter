import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { normalizeApiError } from '../../../cor/ser/errors';
import { APP_POLICY, hasAllowedRole, type SafeUser } from '../../../cor/ser/models';
import { UserService } from '../../../mod/usr/usr/usr.service';
import { AppButton } from '../frm/button';
import { FormActions } from '../frm/form-actions';
import { Badge } from '../uix/badge';
import { DetailField } from '../uix/detail-field';
import { DetailList } from '../uix/detail-list';
import { AppIcon } from '../uix/icon';
import { MetadataBox } from '../uix/metadata-box';
import { FormModal } from '../uix/modal';

@Component({
  selector: 'app-account-info-modal',
  imports: [FormModal, DetailList, DetailField, Badge, MetadataBox, AppButton],
  template: `
    <app-form-modal [isOpen]="open()" [title]="i18n.t('auth.accountInfoTitle')" (closed)="closed.emit()">
      <app-detail-list>
        <app-detail-field [label]="i18n.t('usr.email')" [value]="user().email" />
        <app-detail-field [label]="i18n.t('auth.role')" [hasCustomContent]="true">
          <app-badge variant="primary" extraClass="capitalize">
            {{ user().role }}
          </app-badge>
        </app-detail-field>
        <app-detail-field [label]="i18n.t('auth.tenantId')" [value]="user().tenant_id" [mono]="true" [fullWidth]="true" />
      </app-detail-list>
      <app-metadata-box [record]="user()" />
      <div class="mt-3 flex justify-end border-t border-border pt-3">
        <app-button variant="secondary" (clicked)="closed.emit()">
          {{ i18n.t('common.close') }}
        </app-button>
      </div>
    </app-form-modal>
  `,
})
export class AccountInfoModal {
  readonly i18n = inject(I18nService);
  readonly open = input.required<boolean>();
  readonly user = input.required<SafeUser>();
  readonly closed = output<void>();
}

@Component({
  selector: 'app-change-password-modal',
  imports: [FormModal, FormActions, AppButton, AppIcon],
  template: `
    <app-form-modal
      [isOpen]="open()"
      [title]="i18n.t('auth.changePasswordTitle')"
      [error]="error()"
      (closed)="handleClose()"
      (dismissError)="error.set(null)"
    >
      @if (success()) {
        <div class="space-y-3">
          <p class="rounded-md border border-success/30 bg-success/10 p-2.5 text-xs text-success">
            {{ i18n.t('auth.passwordUpdated') }}
          </p>
          <div class="flex justify-end">
            <app-button (clicked)="handleClose()">{{ i18n.t('common.accept') }}</app-button>
          </div>
        </div>
      } @else {
        <form (submit)="handleSubmit($event)" class="space-y-2">
          @if (!canChange()) {
            <p class="rounded-md border border-border bg-secondary p-2.5 text-xs text-muted-foreground">
              {{ i18n.t('auth.passwordReadonlyNotice', { role: user().role }) }}
            </p>
          }

          <div class="space-y-1">
            <label for="chg-pw-new" class="block text-[11px] font-medium text-muted-foreground">
              {{ i18n.t('auth.newPassword') }} <span class="text-danger">*</span>
            </label>
            <div class="relative">
              <input
                id="chg-pw-new"
                [type]="showPw() ? 'text' : 'password'"
                autocomplete="new-password"
                required
                minlength="8"
                maxlength="100"
                [value]="password()"
                (input)="password.set($any($event.target).value)"
                [placeholder]="i18n.t('auth.min8Chars')"
                class="h-[25px] w-full rounded border border-input bg-surface px-2 pr-7 text-xs text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="button"
                (click)="showPw.set(!showPw())"
                [attr.aria-label]="showPw() ? i18n.t('auth.hidePassword') : i18n.t('auth.showPassword')"
                class="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <app-icon [name]="showPw() ? 'eye-off' : 'eye'" [size]="13" />
              </button>
            </div>
          </div>

          <div class="space-y-1">
            <label for="chg-pw-confirm" class="block text-[11px] font-medium text-muted-foreground">
              {{ i18n.t('auth.confirmPassword') }} <span class="text-danger">*</span>
            </label>
            <div class="relative">
              <input
                id="chg-pw-confirm"
                [type]="showConfirm() ? 'text' : 'password'"
                autocomplete="new-password"
                required
                minlength="8"
                maxlength="100"
                [value]="confirm()"
                (input)="confirm.set($any($event.target).value)"
                [placeholder]="i18n.t('auth.repeatPassword')"
                class="h-[25px] w-full rounded border border-input bg-surface px-2 pr-7 text-xs text-foreground placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="button"
                (click)="showConfirm.set(!showConfirm())"
                [attr.aria-label]="showConfirm() ? i18n.t('auth.hidePassword') : i18n.t('auth.showPassword')"
                class="absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <app-icon [name]="showConfirm() ? 'eye-off' : 'eye'" [size]="13" />
              </button>
            </div>
          </div>

          <app-form-actions [isSubmitting]="saving()" (cancelled)="handleClose()" />
        </form>
      }
    </app-form-modal>
  `,
})
export class ChangePasswordModal {
  readonly i18n = inject(I18nService);
  private readonly userService = inject(UserService);

  readonly open = input.required<boolean>();
  readonly user = input.required<SafeUser>();
  readonly closed = output<void>();

  protected readonly password = signal('');
  protected readonly confirm = signal('');
  protected readonly showPw = signal(false);
  protected readonly showConfirm = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly success = signal(false);
  protected readonly saving = signal(false);
  protected readonly canChange = computed(() => hasAllowedRole(this.user().role, APP_POLICY.adminOnly));

  constructor() {
    effect(() => {
      if (!this.open()) {
        this.password.set('');
        this.confirm.set('');
        this.showPw.set(false);
        this.showConfirm.set(false);
        this.error.set(null);
        this.success.set(false);
        this.saving.set(false);
      }
    });
  }

  protected handleClose(): void {
    this.closed.emit();
  }

  protected handleSubmit(event: Event): void {
    event.preventDefault();
    this.error.set(null);

    if (!this.canChange()) {
      this.error.set(this.i18n.t('auth.passwordNoPermission'));
      return;
    }
    if (this.password().length < 8) {
      this.error.set(this.i18n.t('auth.passwordMinLength'));
      return;
    }
    if (this.password() !== this.confirm()) {
      this.error.set(this.i18n.t('auth.passwordMismatch'));
      return;
    }

    this.saving.set(true);
    this.userService.update(this.user().id, { password: this.password() }).subscribe({
      next: () => {
        this.saving.set(false);
        this.success.set(true);
        this.password.set('');
        this.confirm.set('');
      },
      error: (err: unknown) => {
        this.error.set(normalizeApiError(err).message);
        this.saving.set(false);
      },
    });
  }
}
