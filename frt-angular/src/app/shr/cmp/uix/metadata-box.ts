import { Component, inject, input } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { formatIsoDate } from '../../utl/format.utl';
import { DetailField } from './detail-field';
import { DetailList } from './detail-list';
import { ActiveStatusBadge } from './status-badge';

export interface MetadataRecord {
  id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

@Component({
  selector: 'app-metadata-box',
  imports: [DetailList, DetailField, ActiveStatusBadge],
  template: `
    <div class="mt-4 rounded-md border border-border bg-surface/60 p-3">
      <h3 class="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {{ i18n.t('common.metadata') }}
      </h3>
      <app-detail-list>
        <app-detail-field [label]="i18n.t('common.id')" [value]="record().id" [mono]="true" />
        <app-detail-field [label]="i18n.t('common.status')" [hasCustomContent]="true">
          <app-active-status-badge [isActive]="record().is_active" />
        </app-detail-field>
        <app-detail-field [label]="i18n.t('common.createdAt')" [value]="formatIsoDate(record().created_at)" />
        <app-detail-field [label]="i18n.t('common.updatedAt')" [value]="formatIsoDate(record().updated_at)" />
        @if (record().deleted_at) {
          <app-detail-field [label]="i18n.t('common.deletedAt')" [value]="formatIsoDate(record().deleted_at)" />
        }
      </app-detail-list>
    </div>
  `,
})
export class MetadataBox {
  readonly i18n = inject(I18nService);
  readonly record = input.required<MetadataRecord>();
  protected readonly formatIsoDate = formatIsoDate;
}
