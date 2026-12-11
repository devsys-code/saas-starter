import { Component } from '@angular/core';

@Component({
  selector: 'app-main',
  host: {
    class: 'global-scroll flex min-h-0 flex-1 flex-col overflow-y-auto p-1.5 sm:p-2',
  },
  templateUrl: './main.html',
  styleUrl: './main.css',
})
export class Main {}
