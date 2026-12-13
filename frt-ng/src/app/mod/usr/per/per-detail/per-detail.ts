import { Component, inject, input, output } from '@angular/core';
import { I18n } from '../../../../cor/i18n';
import { Button } from '../../../../utl/frm/button/button';
import { Badge } from '../../../../utl/uix/badge/badge';
import { DetailField } from '../../../../utl/uix/detail-field/detail-field';
import { MetadataBox } from '../../../../utl/uix/metadata-box/metadata-box';
import type { Person } from '../per.type';

@Component({
  selector: 'app-per-detail',
  imports: [Button, Badge, DetailField, MetadataBox],
  host: { class: 'block' },
  templateUrl: './per-detail.html',
})
export class PerDetail {
  protected readonly i18n = inject(I18n);
  readonly person = input.required<Person>();
  readonly busy = input(false);
  readonly edited = output<void>();
  readonly removed = output<void>();
  readonly restored = output<void>();
}
