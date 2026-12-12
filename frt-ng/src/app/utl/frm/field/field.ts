import { Component, input } from '@angular/core';

@Component({
  selector: 'app-field',
  host: { class: 'block' },
  templateUrl: './field.html',
})
export class Field {
  readonly label = input.required<string>();
  readonly htmlFor = input.required<string>();
  readonly required = input(false);
  readonly error = input<string | undefined>(undefined);
  readonly hint = input<string | undefined>(undefined);
}
