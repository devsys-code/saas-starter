import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styles: [],
  template: `
    <main>
      <h1>{{ getWelcomeMessage() }}</h1>
    </main>

    <router-outlet />
  `,
})
export class App {
  protected readonly getWelcomeMessage = (): string => 'Bienvenido a SaaS Template';
}
