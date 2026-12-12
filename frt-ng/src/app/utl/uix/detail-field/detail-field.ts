import { Component, input } from '@angular/core';

@Component({
  selector: 'app-detail-field',
  host: { class: 'block' },
  templateUrl: './detail-field.html',
})
export class DetailField {
  readonly label = input.required<string>();
  readonly mono = input(false);
}
