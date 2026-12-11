import { Component, ElementRef, inject, input, signal } from '@angular/core';

export interface MenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  onSelect: () => void;
}

@Component({
  selector: 'app-menu',
  host: {
    '(window:mousedown)': 'onOutsideClick($event)',
  },
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu {
  private readonly host = inject(ElementRef<HTMLElement>);
  readonly items = input.required<MenuItem[]>();
  protected readonly open = signal(false);

  protected toggle(): void {
    this.open.update((v) => !v);
  }

  protected selectItem(item: MenuItem): void {
    this.open.set(false);
    item.onSelect();
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }
}
