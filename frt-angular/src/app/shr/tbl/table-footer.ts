import { Component, computed, inject, input, output } from '@angular/core';
import { I18nService } from '../../cor/i18n/i18n.service';
import { IconButton } from '../cmp/uix/icon-button';

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100, 500, 1000] as const;
let nextFooterSelectId = 0;

@Component({
  selector: 'app-table-footer',
  imports: [IconButton],
  template: `
    <div class="flex min-h-[26px] shrink-0 flex-wrap items-center justify-end gap-y-1 border-t border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] leading-none text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 sm:px-3">
      <div class="flex min-h-[20px] flex-wrap items-center justify-end gap-2">
        <div class="flex items-center gap-1">
          <label [attr.for]="sizeSelectId" class="hidden text-[11px] leading-none sm:inline">
            {{ i18n.t('table.pageSize') }}
          </label>
          <select
            [id]="sizeSelectId"
            [value]="size()"
            (change)="sizeChange.emit(+$any($event.target).value)"
            [disabled]="isLoading()"
            [attr.aria-label]="i18n.t('table.pageSizeAria')"
            class="h-[18px] rounded border border-border bg-surface px-1 text-[11px] text-foreground focus:outline-none"
          >
            @for (opt of pageSizeOptions; track opt) {
              <option [value]="opt">{{ opt }}</option>
            }
          </select>
        </div>

        <span class="whitespace-nowrap text-[11px] leading-none">
          {{ i18n.t('table.range', { start: start(), end: end(), count: count() }) }}
        </span>

        <div class="flex items-center gap-1">
          <app-icon-button
            icon="chevrons-left"
            [label]="i18n.t('table.firstPage')"
            [size]="13"
            [disabled]="isFirst()"
            extraClass="text-foreground!"
            (clicked)="pageChange.emit(1)"
          />
          <app-icon-button
            icon="chevron-left"
            [label]="i18n.t('table.prevPage')"
            [size]="13"
            [disabled]="isFirst()"
            extraClass="text-foreground!"
            (clicked)="pageChange.emit(prevPage())"
          />
          <app-icon-button
            icon="chevron-right"
            [label]="i18n.t('table.nextPage')"
            [size]="13"
            [disabled]="isLast()"
            extraClass="text-foreground!"
            (clicked)="pageChange.emit(nextPage())"
          />
          <app-icon-button
            icon="chevrons-right"
            [label]="i18n.t('table.lastPage')"
            [size]="13"
            [disabled]="isLast()"
            extraClass="text-foreground!"
            (clicked)="pageChange.emit(safeLastPage())"
          />
        </div>
      </div>
    </div>
  `,
})
export class TableFooter {
  readonly i18n = inject(I18nService);
  protected readonly sizeSelectId = `table-page-size-${++nextFooterSelectId}`;
  protected readonly pageSizeOptions = PAGE_SIZE_OPTIONS;

  readonly count = input.required<number>();
  readonly page = input.required<number>();
  readonly size = input.required<number>();
  readonly lastPage = input.required<number>();
  readonly isLoading = input(false);

  readonly pageChange = output<number>();
  readonly sizeChange = output<number>();

  protected readonly safeLastPage = computed(() => Math.max(1, this.lastPage() || 1));
  protected readonly start = computed(() =>
    this.count() === 0 ? 0 : (this.page() - 1) * this.size() + 1,
  );
  protected readonly end = computed(() =>
    Math.min(this.page() * this.size(), this.count()),
  );
  protected readonly isFirst = computed(() => this.page() <= 1 || this.isLoading());
  protected readonly isLast = computed(
    () => this.page() >= this.safeLastPage() || this.isLoading(),
  );
  protected readonly prevPage = computed(() => Math.max(1, this.page() - 1));
  protected readonly nextPage = computed(() => Math.min(this.safeLastPage(), this.page() + 1));
}
