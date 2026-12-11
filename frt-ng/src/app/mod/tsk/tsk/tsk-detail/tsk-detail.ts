import { Component, inject, input, output } from '@angular/core';
import { I18n } from '../../../../cor/i18n';
import { Button } from '../../../../utl/frm/button/button';
import { Badge } from '../../../../utl/uix/badge/badge';
import { DetailField } from '../../../../utl/uix/detail-field/detail-field';
import { MetadataBox } from '../../../../utl/uix/metadata-box/metadata-box';
import { StatusBadge } from '../../../../utl/uix/status-badge/status-badge';
import type { Task } from '../tsk.type';

@Component({
  selector: 'app-tsk-detail',
  imports: [Button, Badge, DetailField, MetadataBox, StatusBadge],
  templateUrl: './tsk-detail.html',
  styleUrl: './tsk-detail.css',
})
export class TskDetail {
  protected readonly i18n = inject(I18n);
  readonly task = input.required<Task>();
  readonly busy = input(false);
  readonly edited = output<void>();
  readonly removed = output<void>();
  readonly restored = output<void>();
}
