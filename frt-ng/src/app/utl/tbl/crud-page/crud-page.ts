import { Component, input } from '@angular/core';
import { Title } from '../../lyt/adm/title/title';
import { Card } from '../../uix/card/card';

@Component({
  selector: 'app-crud-page',
  imports: [Title, Card],
  host: {
    class: 'flex min-h-0 flex-1 flex-col gap-1 animate-slide-in',
  },
  templateUrl: './crud-page.html',
})
export class CrudPage {
  readonly title = input.required<string>();
}
