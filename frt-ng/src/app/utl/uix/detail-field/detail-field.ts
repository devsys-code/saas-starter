import { Component, input } from '@angular/core';

@Component({
  selector: 'app-detail-field',
  templateUrl: './detail-field.html',
  styleUrl: './detail-field.css',
})
export class DetailField {
  readonly label = input.required<string>();
  readonly mono = input(false);
}
