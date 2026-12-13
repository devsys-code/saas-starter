import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BseHeader } from '../header/header';
import { BseMain } from '../main/main';

@Component({
  selector: 'app-bse-page-layout',
  imports: [RouterOutlet, BseHeader, BseMain],
  template: `
    <div class="flex min-h-dvh flex-col bg-background text-foreground">
      <app-bse-header />
      <app-bse-main>
        <router-outlet />
      </app-bse-main>
    </div>
  `,
})
export class BsePage {}
