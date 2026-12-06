import { Component, computed, inject, input } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { TrafficStatus } from '../../../cor/ser/models';
import { Badge, type BadgeVariant } from './badge';

const TRAFFIC_CONFIG: Record<
  TrafficStatus,
  { key: 'status.green' | 'status.yellow' | 'status.red'; variant: BadgeVariant; dot: string }
> = {
  green: { key: 'status.green', variant: 'success', dot: 'bg-success' },
  yellow: { key: 'status.yellow', variant: 'warning', dot: 'bg-amber-500' },
  red: { key: 'status.red', variant: 'danger', dot: 'bg-danger' },
};

@Component({
  selector: 'app-traffic-status-badge',
  imports: [Badge],
  template: `
    <app-badge [variant]="cfg().variant">
      <span class="h-1.5 w-1.5 rounded-full" [class]="cfg().dot" aria-hidden="true"></span>
      {{ i18n.t(cfg().key) }}
    </app-badge>
  `,
})
export class TrafficStatusBadge {
  readonly i18n = inject(I18nService);
  readonly status = input.required<TrafficStatus>();

  protected readonly cfg = computed(() => TRAFFIC_CONFIG[this.status()] ?? TRAFFIC_CONFIG.yellow);
}

@Component({
  selector: 'app-active-status-badge',
  imports: [Badge],
  template: `
    <app-badge [variant]="isActive() ? 'success' : 'danger'">
      <span
        class="h-1.5 w-1.5 rounded-full"
        [class]="isActive() ? 'bg-success' : 'bg-danger'"
        aria-hidden="true"
      ></span>
      {{ isActive() ? i18n.t('common.active') : i18n.t('common.deleted') }}
    </app-badge>
  `,
})
export class ActiveStatusBadge {
  readonly i18n = inject(I18nService);
  readonly isActive = input.required<boolean>();
}
