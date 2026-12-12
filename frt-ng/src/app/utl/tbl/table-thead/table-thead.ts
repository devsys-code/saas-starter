import { Component, input, output } from '@angular/core';
import { Icon } from '../../uix/icon/icon';
import { TableFilterPopover, type ColumnFilterConfig } from '../table-filter-popover/table-filter-popover';
import { ROW_CHECKBOX_CLASS } from '../../ui/classes';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  filter?: ColumnFilterConfig;
  className?: string;
}

@Component({
  selector: 'thead[app-table-thead]',
  imports: [Icon, TableFilterPopover],
  host: {
    class: 'sticky top-0 z-10 bg-slate-100 dark:bg-zinc-800 text-xs font-medium text-muted-foreground shadow-[0_1px_0_0_var(--color-border)]',
  },
  templateUrl: './table-thead.html',
})
export class TableThead {
  protected readonly rowCheckboxClass = ROW_CHECKBOX_CLASS;
  readonly columns = input.required<TableColumn[]>();
  readonly ordering = input<string | undefined>(undefined);
  readonly filterValues = input<Record<string, string | number | boolean | undefined>>({});
  readonly actionsLabel = input<string | undefined>(undefined);
  readonly selectable = input(false);
  readonly allSelected = input(false);
  readonly hasRows = input(true);
  readonly sorted = output<string>();
  readonly filterApplied = output<Record<string, string | undefined>>();
  readonly toggleAll = output<boolean>();

  protected onToggleAll(event: Event): void {
    this.toggleAll.emit((event.target as HTMLInputElement).checked);
  }
}
