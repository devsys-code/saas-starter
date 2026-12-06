import { Component, computed, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { I18nService } from '../../cor/i18n/i18n.service';
import { Badge } from '../cmp/uix/badge';
import { AppIcon, type LucideName } from '../cmp/uix/icon';
import { IconButton } from '../cmp/uix/icon-button';

const FORMAT_OPTIONS: ReadonlyArray<{ key: string; label: string; icon: LucideName }> = [
  { key: 'excel', label: 'Excel', icon: 'file-spreadsheet' },
  { key: 'pdf', label: 'PDF', icon: 'file-text' },
  { key: 'xml', label: 'XML', icon: 'file-code' },
  { key: 'csv', label: 'CSV', icon: 'file' },
];

const TOOLBAR_ICON =
  'text-primary bg-transparent hover:bg-transparent hover:text-primary-hover border-0';

let nextSearchId = 0;

@Component({
  selector: 'app-table-header',
  imports: [AppIcon, IconButton, Badge],
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <div class="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-2 py-1 sm:flex-nowrap">
      <div class="flex w-full min-w-0 flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
        <label [attr.for]="searchInputId" class="sr-only">{{ i18n.t('table.searchAria') }}</label>
        <input
          [id]="searchInputId"
          type="search"
          [value]="search()"
          (input)="searchChange.emit($any($event.target).value)"
          [placeholder]="i18n.t('common.search')"
          [class]="
            'h-[25px] rounded-md border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted transition-opacity duration-150 focus:outline-none focus:ring-1 focus:ring-primary ' +
            (showSearchInput()
              ? 'w-full sm:w-auto sm:flex-1 sm:min-w-[140px] order-2 sm:order-none opacity-100'
              : 'hidden sm:block sm:flex-1 sm:min-w-0 opacity-0 pointer-events-none')
          "
        />

        @if (activeFilterCount() > 0 || search().trim().length > 0) {
          <button
            type="button"
            (click)="clearFilters.emit()"
            class="inline-flex h-[24px] shrink-0 cursor-pointer items-center gap-1 rounded px-1.5 text-[11px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <app-icon name="x" [size]="12" />
            <span>{{ i18n.t('common.clear') }}</span>
            @if (activeFilterCount() > 0) {
              <app-badge variant="primary">{{ activeFilterCount() }}</app-badge>
            }
          </button>
        }

        <div class="ml-auto flex shrink-0 items-center gap-2.5">
          <app-icon-button
            icon="search"
            [label]="i18n.t('table.toggleSearch')"
            [size]="14"
            [extraClass]="TOOLBAR_ICON + (searchVisible() ? ' text-primary-hover' : '')"
            (clicked)="searchVisible.set(!searchVisible())"
          />

          <app-icon-button
            [icon]="!isActive() ? 'toggle-right' : 'toggle-left'"
            [label]="!isActive() ? i18n.t('table.showActive') : i18n.t('table.showDeleted')"
            [size]="14"
            [extraClass]="!isActive() ? 'text-danger bg-transparent hover:bg-transparent hover:text-danger border-0' : TOOLBAR_ICON"
            (clicked)="isActiveChange.emit(!isActive())"
          />

          @if (canExport()) {
            <div class="relative inline-flex items-center" #exportMenuEl>
              <app-icon-button
                icon="download"
                [label]="isExporting() ? i18n.t('table.exporting') : i18n.t('table.export')"
                [size]="14"
                [spin]="isExporting()"
                [disabled]="isExporting()"
                [expanded]="exportOpen()"
                hasPopup="menu"
                [extraClass]="TOOLBAR_ICON + (exportOpen() ? ' text-primary-hover' : '')"
                (clicked)="toggleExport($event)"
              />

              @if (exportOpen()) {
                <div
                  role="menu"
                  class="animate-fade-in absolute right-0 top-full z-40 mt-1.5 w-52 max-w-[calc(100vw-1.5rem)] rounded-xl border border-border bg-surface p-3 shadow-md dark:shadow-none"
                >
                  <div class="mb-2 text-xs font-normal text-muted">
                    {{
                      selectedCount() > 0
                        ? i18n.t('table.selectedRecords', { count: selectedCount() })
                        : i18n.t('table.allRecords')
                    }}
                  </div>

                  <div class="grid grid-cols-2 gap-1.5">
                    @for (fmt of formatOptions; track fmt.key) {
                      <label
                        [title]="fmt.label"
                        class="flex cursor-pointer select-none items-center gap-2 rounded-lg border border-border bg-transparent px-2 py-1.5 text-xs font-normal text-foreground transition-colors hover:bg-accent/60 dark:hover:bg-accent"
                      >
                        <input
                          type="checkbox"
                          [checked]="selectedFormats().has(fmt.key)"
                          (change)="toggleFormat(fmt.key)"
                          [attr.aria-label]="fmt.label"
                          class="h-3 w-3 rounded border-input accent-primary"
                        />
                        <app-icon [name]="fmt.icon" [size]="14" class="text-muted-foreground" />
                        <span>{{ fmt.label }}</span>
                      </label>
                    }
                  </div>

                  <div class="mt-2 flex gap-1.5">
                    <button
                      type="button"
                      (click)="closeExport()"
                      [title]="i18n.t('common.cancel')"
                      [attr.aria-label]="i18n.t('table.cancelExport')"
                      class="inline-flex h-[25px] flex-1 cursor-pointer items-center justify-center rounded-md border border-border bg-transparent px-2 text-muted transition-colors hover:bg-accent"
                    >
                      <app-icon name="x" [size]="12" />
                    </button>
                    <button
                      type="button"
                      (click)="emitExport(false)"
                      [disabled]="!canDownload()"
                      [title]="i18n.t('table.export')"
                      [attr.aria-label]="i18n.t('table.downloadFiles')"
                      class="inline-flex h-[25px] flex-1 cursor-pointer items-center justify-center rounded-md bg-primary px-2 text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-primary/40 disabled:opacity-70"
                    >
                      <app-icon name="download" [size]="12" />
                    </button>
                    <button
                      type="button"
                      (click)="emitExport(true)"
                      [disabled]="!canDownload()"
                      title="ZIP"
                      [attr.aria-label]="i18n.t('table.downloadZip')"
                      class="inline-flex h-[25px] flex-1 cursor-pointer items-center justify-center rounded-md bg-primary px-2 text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:bg-primary/40 disabled:opacity-70"
                    >
                      <app-icon name="archive" [size]="12" />
                    </button>
                  </div>
                </div>
              }
            </div>
          }

          <app-icon-button
            icon="list-checks"
            [label]="idFilterLabel()"
            [size]="14"
            [extraClass]="TOOLBAR_ICON + (idFilterActive() || selectedCount() > 0 ? ' text-primary-hover' : '')"
            (clicked)="toggleIdFilter.emit()"
          />

          <app-icon-button
            icon="rotate-ccw"
            [label]="i18n.t('table.refresh')"
            [size]="14"
            [spin]="isLoading()"
            [disabled]="isLoading()"
            [extraClass]="TOOLBAR_ICON"
            (clicked)="refresh.emit()"
          />

          @if (canWrite()) {
            <app-icon-button
              icon="plus"
              [label]="i18n.t('table.newRecord', { entity: entityName() })"
              [size]="14"
              [extraClass]="TOOLBAR_ICON"
              (clicked)="add.emit()"
            />
          }
        </div>
      </div>
    </div>
  `,
})
export class TableHeader {
  readonly i18n = inject(I18nService);
  protected readonly searchInputId = `table-search-${++nextSearchId}`;
  protected readonly TOOLBAR_ICON = TOOLBAR_ICON;
  protected readonly formatOptions = FORMAT_OPTIONS;

  readonly search = input.required<string>();
  readonly isActive = input.required<boolean>();
  readonly activeFilterCount = input(0);
  readonly selectedCount = input(0);
  readonly idFilterActive = input(false);
  readonly isLoading = input(false);
  readonly canWrite = input(false);
  readonly entityName = input.required<string>();
  readonly canExport = input(true);
  readonly isExporting = input(false);

  readonly searchChange = output<string>();
  readonly isActiveChange = output<boolean>();
  readonly clearFilters = output<void>();
  readonly toggleIdFilter = output<void>();
  readonly refresh = output<void>();
  readonly add = output<void>();
  readonly exportRequested = output<{ formats: string[]; compressed: boolean }>();

  protected readonly searchVisible = signal(false);
  protected readonly exportOpen = signal(false);
  protected readonly selectedFormats = signal<Set<string>>(new Set());
  private readonly exportMenuRef = viewChild<ElementRef<HTMLElement>>('exportMenuEl');

  protected readonly showSearchInput = computed(
    () => this.searchVisible() || this.search().trim().length > 0,
  );

  protected readonly canDownload = computed(
    () => this.selectedFormats().size > 0 && !this.isExporting(),
  );

  protected readonly idFilterLabel = computed(() => {
    if (this.idFilterActive()) return this.i18n.t('table.clearIdFilter');
    if (this.selectedCount() > 0) return this.i18n.t('table.filterSelected', { count: this.selectedCount() });
    return this.i18n.t('table.selectToFilter');
  });

  protected toggleExport(event: MouseEvent): void {
    event.stopPropagation();
    const next = !this.exportOpen();
    this.exportOpen.set(next);
    if (!next) this.selectedFormats.set(new Set());
  }

  protected closeExport(): void {
    this.exportOpen.set(false);
    this.selectedFormats.set(new Set());
  }

  protected toggleFormat(key: string): void {
    this.selectedFormats.update((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  protected emitExport(compressed: boolean): void {
    if (!this.canDownload()) return;
    this.exportRequested.emit({
      formats: Array.from(this.selectedFormats()),
      compressed,
    });
    this.closeExport();
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.exportOpen()) return;
    const container = this.exportMenuRef()?.nativeElement;
    if (container && event.target instanceof Node && container.contains(event.target)) return;
    this.closeExport();
  }
}
