import { Component, computed, DestroyRef, effect, ElementRef, inject, input, model, output, signal } from '@angular/core';
import type { ExportFormat, ExportPayload } from '../../../cor/export';
import { I18n } from '../../../cor/i18n';
import { Badge } from '../../uix/badge/badge';
import { Icon, type IconName } from '../../uix/icon/icon';
import { IconButton } from '../../uix/icon-button/icon-button';
import { EXPORT_PRIMARY_BTN_CLASS, TOOLBAR_PRIMARY_ICON_CLASS } from '../../ui/classes';

const FORMAT_OPTIONS: { key: ExportFormat; label: string; icon: IconName }[] = [
  { key: 'excel', label: 'Excel', icon: 'fileSpreadsheet' },
  { key: 'pdf', label: 'PDF', icon: 'fileText' },
  { key: 'xml', label: 'XML', icon: 'fileCode' },
  { key: 'csv', label: 'CSV', icon: 'file' },
];

let nextSearchId = 0;

@Component({
  selector: 'app-table-header',
  imports: [Badge, Icon, IconButton],
  host: {
    '(window:mousedown)': 'onOutsideClick($event)',
  },
  templateUrl: './table-header.html',
})
export class TableHeader {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly i18n = inject(I18n);
  protected readonly formatOptions = FORMAT_OPTIONS;
  protected readonly searchId = `table-search-${++nextSearchId}`;
  protected readonly exportPrimaryBtnClass = EXPORT_PRIMARY_BTN_CLASS;
  protected readonly toolbarPrimaryIconClass = TOOLBAR_PRIMARY_ICON_CLASS;
  private searchTimer: ReturnType<typeof setTimeout> | undefined;

  readonly searchPlaceholder = input.required<string>();
  readonly search = model('');
  readonly isActive = input(true);
  readonly activeFilterCount = input(0);
  readonly selectedCount = input(0);
  readonly idFilterActive = input(false);
  readonly isLoading = input(false);
  readonly isExporting = input(false);

  readonly isActiveChanged = output<boolean>();
  readonly filtersCleared = output<void>();
  readonly idFilterToggled = output<void>();
  readonly refreshed = output<void>();
  readonly created = output<void>();
  readonly exported = output<ExportPayload>();

  protected readonly searchVisible = signal(false);
  protected readonly draftSearch = signal('');
  protected readonly exportOpen = signal(false);
  protected readonly selectedFormats = signal<Set<ExportFormat>>(new Set());

  protected readonly showSearch = computed(
    () => this.searchVisible() || this.draftSearch().trim().length > 0 || this.search().trim().length > 0,
  );

  protected readonly idFilterLabel = computed(() => {
    if (this.idFilterActive()) return this.i18n.t('table.clearIdFilter');
    const count = this.selectedCount();
    return count > 0
      ? this.i18n.t('table.filterSelected', { count })
      : this.i18n.t('table.selectRowsToFilter');
  });

  constructor() {
    effect(() => {
      this.draftSearch.set(this.search());
    });
    this.destroyRef.onDestroy(() => this.clearSearchTimer());
  }

  private clearSearchTimer(): void {
    if (this.searchTimer !== undefined) {
      clearTimeout(this.searchTimer);
      this.searchTimer = undefined;
    }
  }

  protected onSearchInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.draftSearch.set(val);
    this.clearSearchTimer();
    this.searchTimer = setTimeout(() => {
      this.searchTimer = undefined;
      if (val !== this.search()) {
        this.search.set(val);
      }
    }, 300);
  }

  protected onClearFilters(): void {
    this.clearSearchTimer();
    this.draftSearch.set('');
    this.filtersCleared.emit();
  }

  protected toggleExport(): void {
    this.exportOpen.update((v) => !v);
  }

  protected closeExport(): void {
    this.exportOpen.set(false);
    this.selectedFormats.set(new Set());
  }

  protected toggleFormat(fmt: ExportFormat): void {
    this.selectedFormats.update((prev) => {
      const next = new Set(prev);
      if (next.has(fmt)) next.delete(fmt);
      else next.add(fmt);
      return next;
    });
  }

  protected emitExport(compressed: boolean): void {
    const fmts = this.selectedFormats();
    if (fmts.size === 0 || this.isExporting()) return;
    this.exported.emit({ formats: Array.from(fmts), compressed });
    this.closeExport();
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.exportOpen() && !this.host.nativeElement.contains(event.target as Node)) {
      this.closeExport();
    }
  }
}
