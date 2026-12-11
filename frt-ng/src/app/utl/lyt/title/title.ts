import { Component, input } from '@angular/core';

@Component({
  selector: 'app-title',
  templateUrl: './title.html',
  styleUrl: './title.css',
})
export class Title {
  readonly title = input.required<string>();
}
