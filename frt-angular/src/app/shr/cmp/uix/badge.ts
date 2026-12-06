import { Component, computed, input } from '@angular/core';

export type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'outline';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-secondary text-foreground',
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  danger: 'bg-danger/10 text-danger',
  outline: 'bg-transparent text-muted-foreground border border-border',
};

@Component({
  selector: 'app-badge',
  template: `
    <span [class]="classes()">
      <ng-content />
    </span>
  `,
})
export class Badge {
  readonly variant = input<BadgeVariant>('default');
  readonly extraClass = input('');

  protected readonly classes = computed(() =>
    `inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none ${VARIANT_CLASSES[this.variant()]} ${this.extraClass()}`.trim(),
  );
}
