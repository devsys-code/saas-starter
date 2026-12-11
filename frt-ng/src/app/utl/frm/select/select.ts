import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { Icon } from '../../uix/icon/icon';

export interface SelectOption {
  value: string;
  label: string;
}

@Component({
  selector: 'app-select',
  imports: [Icon],
  host: {
    '(window:mousedown)': 'onOutsideClick($event)',
    '(window:keydown.escape)': 'close()',
    '(window:resize)': 'reposition()',
    '(document:scroll)': 'reposition()',
  },
  templateUrl: './select.html',
  styleUrl: './select.css',
})
export class Select {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly triggerRef = viewChild<ElementRef<HTMLElement>>('trigger');

  readonly inputId = input<string | undefined>(undefined);
  readonly options = input.required<SelectOption[]>();
  readonly placeholder = input<string | undefined>(undefined);
  readonly ariaLabel = input<string | undefined>(undefined);
  readonly disabled = input(false);
  readonly hasError = input(false);
  readonly extraClass = input('');
  readonly value = model('');

  protected readonly isOpen = signal(false);
  protected readonly openUp = signal(false);
  protected readonly topPx = signal<number | null>(null);
  protected readonly bottomPx = signal<number | null>(null);
  protected readonly leftPx = signal(0);
  protected readonly widthPx = signal(0);
  protected readonly maxHeightPx = signal(192);

  protected readonly selectedOption = computed(
    () => this.options().find((opt) => opt.value === this.value()) ?? null,
  );
  protected readonly displayLabel = computed(
    () => this.selectedOption()?.label ?? this.placeholder() ?? 'Seleccionar...',
  );

  protected toggle(trigger: HTMLElement): void {
    if (this.disabled()) return;
    if (!this.isOpen()) {
      this.updatePlacement(trigger);
    }
    this.isOpen.update((v) => !v);
  }

  protected reposition(): void {
    const el = this.triggerRef()?.nativeElement;
    if (this.isOpen() && el) {
      this.updatePlacement(el);
    }
  }

  private updatePlacement(trigger: HTMLElement): void {
    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const up = spaceBelow < 200 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(96, Math.min(192, (up ? spaceAbove : spaceBelow) - 12));
    this.openUp.set(up);
    this.leftPx.set(rect.left);
    this.widthPx.set(rect.width);
    this.maxHeightPx.set(maxHeight);
    if (up) {
      this.topPx.set(null);
      this.bottomPx.set(window.innerHeight - rect.top);
    } else {
      this.bottomPx.set(null);
      this.topPx.set(rect.bottom);
    }
  }

  protected selectValue(val: string): void {
    this.value.set(val);
    this.isOpen.set(false);
  }

  protected close(): void {
    this.isOpen.set(false);
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.isOpen() && !this.host.nativeElement.contains(event.target as Node)) {
      this.isOpen.set(false);
    }
  }
}
