import { Component, input } from '@angular/core';

@Component({
  selector: 'app-card',
  host: { class: 'contents' },
  templateUrl: './card.html',
})
export class Card {
  readonly extraClass = input('');
}
