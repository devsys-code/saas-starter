import { Component, input, output } from '@angular/core';
import { AppIcon, type LucideName } from './icon';

@Component({
  selector: 'app-icon-button',
  imports: [AppIcon],
  template: `
    <button
      type="button"
      class="group inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md p-0 text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground active:scale-95 disabled:opacity-40"
      [style.width.px]="size() + 8"
      [style.height.px]="size() + 8"
      [attr.aria-label]="label()"
      [title]="label()"
      [attr.aria-expanded]="expanded()"
      [attr.aria-haspopup]="hasPopup()"
      [attr.aria-pressed]="pressed()"
      (click)="clicked.emit($event)"
    >
      <app-icon [name]="icon()" [size]="size()" />
    </button>
  `,
})
export class IconButton {
  readonly icon = input.required<LucideName>();
  readonly label = input.required<string>();
  readonly size = input(15);
  readonly expanded = input<boolean | undefined>(undefined);
  readonly hasPopup = input<string | undefined>(undefined);
  readonly pressed = input<boolean | undefined>(undefined);
  readonly clicked = output<MouseEvent>();
}
