import { Component, input, output } from '@angular/core';
import { Select, type SelectOption } from '../../frm/select/select';
import { IconButton } from '../../uix/icon-button/icon-button';

const SIZE_OPTIONS: SelectOption[] = [
  { value: '10', label: '10' },
  { value: '20', label: '20' },
  { value: '50', label: '50' },
  { value: '100', label: '100' },
  { value: '500', label: '500' },
  { value: '1000', label: '1000' },
];

@Component({
  selector: 'app-table-footer',
  imports: [Select, IconButton],
  templateUrl: './table-footer.html',
  styleUrl: './table-footer.css',
})
export class TableFooter {
  protected readonly sizeOptions = SIZE_OPTIONS;
  readonly count = input.required<number>();
  readonly page = input.required<number>();
  readonly size = input.required<number>();
  readonly last = input.required<number>();
  readonly showingText = input.required<string>();
  readonly sizeLabel = input.required<string>();
  readonly prevLabel = input.required<string>();
  readonly nextLabel = input.required<string>();
  readonly pageChanged = output<number>();
  readonly sizeChanged = output<number>();
}
