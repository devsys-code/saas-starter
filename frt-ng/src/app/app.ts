import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Page } from './utl/lyt/page/page';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Page],
  template: `
    <app-page-layout>
      <router-outlet />
    </app-page-layout>
  `,
})
export class App {}
