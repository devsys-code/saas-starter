import { Component } from '@angular/core';

@Component({
  selector: 'app-bse-main',
  host: { class: 'contents' },
  template: `
    <main class="global-scroll flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto p-4">
      <div class="w-full max-w-sm">
        <ng-content />
      </div>
    </main>
  `,
})
export class BseMain {}
