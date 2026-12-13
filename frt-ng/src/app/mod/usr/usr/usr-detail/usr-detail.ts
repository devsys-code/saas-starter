import { Component, inject, input, output } from '@angular/core';
import { I18n } from '../../../../cor/i18n';
import { Button } from '../../../../utl/frm/button/button';
import { Badge, type BadgeVariant } from '../../../../utl/uix/badge/badge';
import { DetailField } from '../../../../utl/uix/detail-field/detail-field';
import { MetadataBox } from '../../../../utl/uix/metadata-box/metadata-box';
import type { User, UserRole } from '../usr.type';

const ROLE_VARIANT: Record<UserRole, BadgeVariant> = {
  tenant: 'primary',
  admin: 'warning',
  member: 'success',
  viewer: 'neutral',
};

@Component({
  selector: 'app-usr-detail',
  imports: [Button, Badge, DetailField, MetadataBox],
  host: { class: 'block' },
  templateUrl: './usr-detail.html',
})
export class UsrDetail {
  protected readonly i18n = inject(I18n);
  readonly user = input.required<User>();
  readonly busy = input(false);
  readonly edited = output<void>();
  readonly removed = output<void>();
  readonly restored = output<void>();

  protected roleVariant(role?: UserRole): BadgeVariant {
    return ROLE_VARIANT[role ?? 'member'];
  }
}
