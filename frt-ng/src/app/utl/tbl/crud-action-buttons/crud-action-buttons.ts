import { Component, input, output } from '@angular/core';
import { IconButton } from '../../uix/icon-button/icon-button';

@Component({
  selector: 'app-crud-action-buttons',
  imports: [IconButton],
  templateUrl: './crud-action-buttons.html',
  styleUrl: './crud-action-buttons.css',
})
export class CrudActionButtons {
  readonly isActive = input.required<boolean>();
  readonly detailLabel = input.required<string>();
  readonly editLabel = input.required<string>();
  readonly deleteLabel = input.required<string>();
  readonly restoreLabel = input.required<string>();
  readonly detail = output<void>();
  readonly edit = output<void>();
  readonly remove = output<void>();
  readonly restore = output<void>();
}
