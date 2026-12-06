import { Component, computed, ElementRef, inject, input, output, signal } from '@angular/core';
import { I18nService } from '../../cor/i18n/i18n.service';
import { AppButton } from '../cmp/frm/button';
import { AppIcon } from '../cmp/uix/icon';
import type { ColumnFilterConfig } from './crud-table';

const getFilterKeys = (filter: ColumnFilterConfig): string[] => {
  switch (filter.type) {
    case 'text':
      return [`${filter.keyPrefix}_contains`, `${filter.keyPrefix}_starts`, `${filter.keyPrefix}_ends`];
    case 'exact':
    case 'select':
      return [filter.key];
    case 'date':
      return [filter.keyPrefix, `${filter.keyPrefix}_from`, `${filter.keyPrefix}_to`];
    case 'numberRange':
      return [filter.minKey, filter.maxKey];
  }
};

@Component({
  selector: 'app-table-filter-popover',
  imports: [AppIcon, AppButton],
  host: {
    class: 'relative inline-flex',
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <button
      type="button"
      (click)="toggle($event)"
      [attr.aria-label]="i18n.t('table.filterBy', { label: columnHeader() })"
      [attr.aria-expanded]="isOpen()"
      [class]="
        'cursor-pointer rounded p-0.5 transition-all duration-150 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring ' +
        (hasActiveFilter() || isOpen()
          ? 'opacity-100 text-primary'
          : 'opacity-0 group-hover/th:opacity-80 hover:opacity-100! focus-visible:opacity-100 text-muted-foreground')
      "
    >
      <app-icon name="filter" [size]="11" />
    </button>

    @if (isOpen()) {
      <div
        (click)="$event.stopPropagation()"
        class="absolute left-0 top-full z-50 mt-1 min-w-[190px] max-w-[calc(100vw-1rem)] space-y-2 rounded-lg border border-border bg-popover p-2.5 text-left font-normal normal-case text-popover-foreground shadow-xl"
      >
        <div class="text-[10px] font-medium uppercase tracking-wide text-muted">
          {{ columnHeader() }}
        </div>

        @switch (filter().type) {
          @case ('text') {
            <div class="space-y-2">
              <select
                [value]="textMode()"
                (change)="textMode.set($any($event.target).value)"
                class="h-[25px] w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
              >
                <option value="contains">{{ i18n.t('filter.contains') }}</option>
                <option value="starts">{{ i18n.t('filter.starts') }}</option>
                <option value="ends">{{ i18n.t('filter.ends') }}</option>
              </select>
              <input
                type="text"
                [value]="textDraft()"
                (input)="textDraft.set($any($event.target).value)"
                (keydown.enter)="applyText()"
                [placeholder]="filterPlaceholder() ?? i18n.t('filter.value')"
                class="h-[25px] w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
              />
              <div class="flex justify-end gap-1">
                <app-button variant="ghost" size="xs" (clicked)="clearColumn()">{{ i18n.t('common.clear') }}</app-button>
                <app-button size="xs" (clicked)="applyText()">{{ i18n.t('common.apply') }}</app-button>
              </div>
            </div>
          }
          @case ('exact') {
            <div class="space-y-2">
              <input
                type="text"
                [value]="textDraft()"
                (input)="textDraft.set($any($event.target).value)"
                (keydown.enter)="applyExact()"
                [placeholder]="filterPlaceholder() ?? i18n.t('filter.value')"
                class="h-[25px] w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
              />
              <div class="flex justify-end gap-1">
                <app-button variant="ghost" size="xs" (clicked)="clearColumn()">{{ i18n.t('common.clear') }}</app-button>
                <app-button size="xs" (clicked)="applyExact()">{{ i18n.t('common.apply') }}</app-button>
              </div>
            </div>
          }
          @case ('select') {
            <div class="space-y-2">
              <select
                [value]="selectValue()"
                (change)="applySelect($any($event.target).value)"
                class="h-[25px] w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
              >
                <option value="">{{ i18n.t('common.all') }}</option>
                @for (opt of selectOptions(); track opt.value) {
                  <option [value]="opt.value">{{ opt.label }}</option>
                }
              </select>
              @if (hasActiveFilter()) {
                <div class="flex justify-end">
                  <app-button variant="ghost" size="xs" (clicked)="clearColumn()">{{ i18n.t('common.clear') }}</app-button>
                </div>
              }
            </div>
          }
          @case ('date') {
            <div class="space-y-2">
              <div>
                <label class="mb-0.5 block text-[10px] text-muted">{{ i18n.t('filter.from') }}</label>
                <input
                  type="date"
                  [value]="dateFrom()"
                  (input)="dateFrom.set($any($event.target).value)"
                  class="h-[25px] w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
                />
              </div>
              <div>
                <label class="mb-0.5 block text-[10px] text-muted">{{ i18n.t('filter.to') }}</label>
                <input
                  type="date"
                  [value]="dateTo()"
                  (input)="dateTo.set($any($event.target).value)"
                  class="h-[25px] w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
                />
              </div>
              <div class="flex justify-end gap-1">
                <app-button variant="ghost" size="xs" (clicked)="clearColumn()">{{ i18n.t('common.clear') }}</app-button>
                <app-button size="xs" (clicked)="applyDate()">{{ i18n.t('common.apply') }}</app-button>
              </div>
            </div>
          }
          @case ('numberRange') {
            <div class="space-y-2">
              <input
                type="number"
                [value]="numMin()"
                (input)="numMin.set($any($event.target).value)"
                [placeholder]="i18n.t('filter.min')"
                class="h-[25px] w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
              />
              <input
                type="number"
                [value]="numMax()"
                (input)="numMax.set($any($event.target).value)"
                [placeholder]="i18n.t('filter.max')"
                class="h-[25px] w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
              />
              <div class="flex justify-end gap-1">
                <app-button variant="ghost" size="xs" (clicked)="clearColumn()">{{ i18n.t('common.clear') }}</app-button>
                <app-button size="xs" (clicked)="applyNumberRange()">{{ i18n.t('common.apply') }}</app-button>
              </div>
            </div>
          }
        }
      </div>
    }
  `,
})
export class TableFilterPopover {
  readonly i18n = inject(I18nService);
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly columnHeader = input.required<string>();
  readonly filter = input.required<ColumnFilterConfig>();
  readonly values = input.required<Record<string, string>>();
  readonly filterChange = output<{ key: string; value: string }>();

  protected readonly isOpen = signal(false);
  protected readonly textMode = signal<'contains' | 'starts' | 'ends'>('contains');
  protected readonly textDraft = signal('');
  protected readonly dateFrom = signal('');
  protected readonly dateTo = signal('');
  protected readonly numMin = signal('');
  protected readonly numMax = signal('');

  protected readonly hasActiveFilter = computed(() => {
    const vals = this.values();
    return getFilterKeys(this.filter()).some((k) => Boolean(vals[k]?.trim()));
  });

  protected readonly filterPlaceholder = computed(() => {
    const f = this.filter();
    return f.type === 'text' || f.type === 'exact' ? f.placeholder : undefined;
  });

  protected readonly selectOptions = computed(() => {
    const f = this.filter();
    return f.type === 'select' ? f.options : [];
  });

  protected readonly selectValue = computed(() => {
    const f = this.filter();
    return f.type === 'select' ? (this.values()[f.key] ?? '') : '';
  });

  protected toggle(event: MouseEvent): void {
    event.stopPropagation();
    const next = !this.isOpen();
    if (next) this.syncDraftFromValues();
    this.isOpen.set(next);
  }

  private syncDraftFromValues(): void {
    const f = this.filter();
    const vals = this.values();
    if (f.type === 'text') {
      const mode = vals[`${f.keyPrefix}_starts`]
        ? 'starts'
        : vals[`${f.keyPrefix}_ends`]
          ? 'ends'
          : 'contains';
      this.textMode.set(mode);
      this.textDraft.set(vals[`${f.keyPrefix}_${mode}`] ?? '');
    } else if (f.type === 'exact') {
      this.textDraft.set(vals[f.key] ?? '');
    } else if (f.type === 'date') {
      this.dateFrom.set(vals[`${f.keyPrefix}_from`] ?? '');
      this.dateTo.set(vals[`${f.keyPrefix}_to`] ?? '');
    } else if (f.type === 'numberRange') {
      this.numMin.set(vals[f.minKey] ?? '');
      this.numMax.set(vals[f.maxKey] ?? '');
    }
  }

  protected applyText(): void {
    const f = this.filter();
    if (f.type !== 'text') return;
    this.filterChange.emit({ key: `${f.keyPrefix}_contains`, value: '' });
    this.filterChange.emit({ key: `${f.keyPrefix}_starts`, value: '' });
    this.filterChange.emit({ key: `${f.keyPrefix}_ends`, value: '' });
    this.filterChange.emit({ key: `${f.keyPrefix}_${this.textMode()}`, value: this.textDraft().trim() });
    this.isOpen.set(false);
  }

  protected applyExact(): void {
    const f = this.filter();
    if (f.type !== 'exact') return;
    this.filterChange.emit({ key: f.key, value: this.textDraft().trim() });
    this.isOpen.set(false);
  }

  protected applySelect(val: string): void {
    const f = this.filter();
    if (f.type !== 'select') return;
    this.filterChange.emit({ key: f.key, value: val });
    this.isOpen.set(false);
  }

  protected applyDate(): void {
    const f = this.filter();
    if (f.type !== 'date') return;
    this.filterChange.emit({ key: `${f.keyPrefix}_from`, value: this.dateFrom().trim() });
    this.filterChange.emit({ key: `${f.keyPrefix}_to`, value: this.dateTo().trim() });
    this.isOpen.set(false);
  }

  protected applyNumberRange(): void {
    const f = this.filter();
    if (f.type !== 'numberRange') return;
    this.filterChange.emit({ key: f.minKey, value: this.numMin().trim() });
    this.filterChange.emit({ key: f.maxKey, value: this.numMax().trim() });
    this.isOpen.set(false);
  }

  protected clearColumn(): void {
    for (const k of getFilterKeys(this.filter())) {
      this.filterChange.emit({ key: k, value: '' });
    }
    this.isOpen.set(false);
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) return;
    const target = event.target;
    if (target instanceof Node && this.host.nativeElement.contains(target)) return;
    this.isOpen.set(false);
  }
}
