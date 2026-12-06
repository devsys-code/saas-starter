import { Component, input } from '@angular/core';

@Component({
  selector: 'app-detail-field',
  host: { '[class]': "fullWidth() ? 'sm:col-span-2 block' : 'block'" },
  template: `
    <div>
      <dt class="text-[11px] font-medium text-muted-foreground">{{ label() }}</dt>
      <dd
        class="mt-0.5 text-xs text-foreground break-words"
        [class.font-mono]="mono()"
        [class.text-[11px]]="mono()"
      >
        @if (hasCustomContent()) {
          <ng-content />
        } @else if (value() === null || value() === undefined || value() === '') {
          <span class="text-muted-foreground">—</span>
        } @else {
          {{ value() }}
        }
      </dd>
    </div>
  `,
})
export class DetailField {
  readonly label = input.required<string>();
  readonly value = input<string | number | null | undefined>(undefined);
  readonly mono = input(false);
  readonly fullWidth = input(false);
  readonly hasCustomContent = input(false);
}
