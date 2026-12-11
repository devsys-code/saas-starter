import { Component, computed, input, output } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
export type ButtonSize = 'xs' | 'sm' | 'md';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover shadow-xs',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-accent',
  outline: 'border border-border bg-surface text-muted hover:text-foreground hover:bg-accent',
  danger: 'bg-danger text-destructive-foreground hover:bg-danger-hover shadow-xs',
  ghost: 'text-muted-foreground hover:text-foreground hover:bg-accent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'h-[25px] px-2 py-0 text-[11px] gap-1',
  sm: 'h-[25px] px-2.5 py-0 text-xs gap-1.5',
  md: 'h-[25px] px-3.5 py-0 text-xs gap-1.5',
};

@Component({
  selector: 'app-button',
  templateUrl: './button.html',
  styleUrl: './button.css',
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('sm');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input(false);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly extraClass = input('');
  readonly clicked = output<MouseEvent>();

  protected readonly classes = computed(
    () =>
      `inline-flex cursor-pointer items-center justify-center rounded font-medium leading-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[this.variant()]} ${SIZE_CLASSES[this.size()]} ${this.extraClass()}`.trim(),
  );
}
