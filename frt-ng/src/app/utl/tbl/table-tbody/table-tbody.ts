import { Component, input } from '@angular/core';

@Component({
  selector: 'tbody[app-table-tbody]',
  host: {
    class: 'bg-card',
  },
  templateUrl: './table-tbody.html',
  styleUrl: './table-tbody.css',
})
export class TableTbody {
  readonly empty = input(false);
  readonly colCount = input.required<number>();
  readonly emptyText = input.required<string>();
}
