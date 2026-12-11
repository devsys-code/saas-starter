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
  ghost: 'text-primary hover:bg-primary/10',
  info: 'text-info hover:bg-info/15',
  warning: 'text-warning hover:bg-warning/15',
  danger: 'text-danger hover:bg-danger/15',
  success: 'text-success hover:bg-success/15',
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover shadow-xs',
};

@Component({
  selector: 'app-icon-button',
  imports: [Icon],
  templateUrl: './icon-button.html',
  styleUrl: './icon-button.css',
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
