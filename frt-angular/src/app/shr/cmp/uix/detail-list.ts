import { Component, input } from '@angular/core';

@Component({
  selector: 'app-detail-list',
  template: `
    <dl [class]="'grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 ' + extraClass()">
      <ng-content />
    </dl>
  `,
})
export class DetailList {
  readonly extraClass = input('');
}
