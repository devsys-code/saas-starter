import { Component, computed, input, output } from '@angular/core';
import { AppIcon } from '../uix/icon';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
export type ButtonSize = 'xs' | 'sm' | 'md';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary hover:bg-primary-hover text-primary-foreground shadow-xs',
  secondary: 'bg-secondary hover:bg-accent text-secondary-foreground',
  outline: 'border border-border bg-surface text-muted hover:text-foreground hover:bg-accent',
  danger: 'bg-danger hover:bg-danger-hover text-destructive-foreground',
  ghost: 'text-muted-foreground hover:text-foreground hover:bg-accent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'h-[25px] px-2 py-0 text-[11px] gap-1',
  sm: 'h-[25px] px-2.5 py-0 text-xs gap-1.5',
  md: 'h-[25px] px-3.5 py-0 text-xs gap-1.5',
};

@Component({
  selector: 'app-button',
  imports: [AppIcon],
  template: `
    <button
      [type]="type()"
      [disabled]="disabled() || isLoading()"
      [class]="classes()"
      (click)="clicked.emit($event)"
    >
      @if (isLoading()) {
        <app-icon name="loader-2" [size]="13" [spin]="true" />
      }
      <ng-content />
    </button>
  `,
})
export class AppButton {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('sm');
  readonly isLoading = input(false);
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input(false);
  readonly extraClass = input('');
  readonly clicked = output<MouseEvent>();

  protected readonly classes = computed(() =>
    `inline-flex items-center justify-center rounded font-medium leading-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 cursor-pointer ${VARIANT_CLASSES[this.variant()]} ${SIZE_CLASSES[this.size()]} ${this.extraClass()}`.trim(),
  );
}
