import { Component } from '@angular/core';

@Component({
  selector: 'app-table',
  host: {
    class: 'min-h-0 flex-1 overflow-auto table-scroll',
  },
  templateUrl: './table.html',
  styleUrl: './table.css',
})
export class Table {}
