import { Component, computed, input, output } from '@angular/core';
import { AppIcon, type LucideName } from './icon';

export type IconButtonVariant = 'ghost' | 'info' | 'warning' | 'danger' | 'success' | 'primary';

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
  imports: [AppIcon],
  template: `
    <button
      type="button"
      [class]="buttonClass()"
      [style.width.px]="boxSize()"
      [style.height.px]="boxSize()"
      [disabled]="disabled()"
      [attr.aria-label]="label()"
      [title]="label()"
      [attr.aria-expanded]="expanded()"
      [attr.aria-haspopup]="hasPopup()"
      [attr.aria-pressed]="pressed()"
      (click)="clicked.emit($event)"
    >
      <app-icon [name]="icon()" [size]="size()" [spin]="spin()" />
    </button>
  `,
})
export class IconButton {
  readonly icon = input.required<LucideName>();
  readonly label = input.required<string>();
  readonly size = input(14);
  readonly variant = input<IconButtonVariant>('ghost');
  readonly spin = input(false);
  readonly disabled = input(false);
  readonly extraClass = input('');
  readonly expanded = input<boolean | undefined>(undefined);
  readonly hasPopup = input<string | undefined>(undefined);
  readonly pressed = input<boolean | undefined>(undefined);
  readonly clicked = output<MouseEvent>();

  protected readonly boxSize = computed(() => Math.min(25, this.size() + 8));
  protected readonly buttonClass = computed(
    () =>
      `group inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md p-0 transition-colors duration-150 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${VARIANT_CLASSES[this.variant()]} ${this.extraClass()}`.trim(),
  );
}
