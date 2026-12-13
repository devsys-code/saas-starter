import { Component, input, output } from '@angular/core';
import { Icon, IconName } from '../icon/icon';

export type IconButtonVariant =
  | 'ghost'
  | 'info'
  | 'warning'
  | 'danger'
  | 'success'
  | 'primary';

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  ghost: 'text-muted-foreground hover:text-foreground hover:bg-accent',
  info: 'text-sky-600 dark:text-sky-400 hover:bg-sky-500/15',
  warning: 'text-amber-600 dark:text-amber-400 hover:bg-amber-500/15',
  danger: 'text-red-600 dark:text-red-400 hover:bg-red-500/15',
  success: 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/15',
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
};

@Component({
  selector: 'app-icon-button',
  imports: [Icon],
  host: { class: 'contents' },
  templateUrl: './icon-button.html',
})
export class IconButton {
  readonly name = input.required<IconName>();
  readonly label = input.required<string>();
  readonly size = input(14);
  readonly variant = input<IconButtonVariant>('ghost');
  readonly spin = input(false);
  readonly disabled = input(false);
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly extraClass = input('');
  readonly clicked = output<MouseEvent>();

  protected variantClass(): string {
    return VARIANT_CLASSES[this.variant()];
  }
}
