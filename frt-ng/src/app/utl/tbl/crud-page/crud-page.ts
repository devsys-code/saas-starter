import { Component, input } from '@angular/core';
import { Title } from '../../lyt/title/title';

@Component({
  selector: 'app-crud-page',
  imports: [Title],
  host: {
    class: 'flex min-h-0 flex-1 flex-col gap-1',
  },
  templateUrl: './crud-page.html',
  styleUrl: './crud-page.css',
})
export class CrudPage {
  readonly title = input.required<string>();
}
