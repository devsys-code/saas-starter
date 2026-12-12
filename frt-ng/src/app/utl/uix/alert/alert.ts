import { Component, computed, input, output } from '@angular/core';
import { Icon, type IconName } from '../icon/icon';

export type AlertVariant = 'info' | 'danger' | 'success';

const ALERT_CLASSES: Record<AlertVariant, string> = {
  info: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200',
  danger: 'border-danger/30 bg-danger/10 text-danger',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200',
};

@Component({
  selector: 'app-alert',
  imports: [Icon],
  templateUrl: './alert.html',
})
export class Alert {
  readonly variant = input<AlertVariant>('info');
  readonly dismissible = input(false);
  readonly dismissed = output<void>();
  protected readonly classes = computed(
    () => `flex items-start gap-2 rounded-md border px-3 py-2 text-xs ${ALERT_CLASSES[this.variant()]}`,
  );
  protected readonly iconName = computed<IconName>(() =>
    this.variant() === 'danger' ? 'alert' : this.variant() === 'success' ? 'check' : 'info',
  );
}
