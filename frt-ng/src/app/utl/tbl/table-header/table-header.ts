import { Component, computed, ElementRef, inject, input, model, output, signal } from '@angular/core';
import type { ExportFormat, ExportPayload } from '../../../cor/export';
import { Badge } from '../../uix/badge/badge';
import { Icon, type IconName } from '../../uix/icon/icon';
import { IconButton } from '../../uix/icon-button/icon-button';

const FORMAT_OPTIONS: { key: ExportFormat; label: string; icon: IconName }[] = [
  { key: 'excel', label: 'Excel', icon: 'fileSpreadsheet' },
  { key: 'pdf', label: 'PDF', icon: 'fileText' },
  { key: 'xml', label: 'XML', icon: 'fileCode' },
  { key: 'csv', label: 'CSV', icon: 'file' },
];

@Component({
  selector: 'app-table-header',
  imports: [Badge, Icon, IconButton],
  host: {
    '(window:mousedown)': 'onOutsideClick($event)',
  },
  templateUrl: './table-header.html',
  styleUrl: './table-header.css',
})
export class TableHeader {
  private readonly host = inject(ElementRef<HTMLElement>);
  protected readonly formatOptions = FORMAT_OPTIONS;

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
  protected readonly exportOpen = signal(false);
  protected readonly selectedFormats = signal<Set<ExportFormat>>(new Set());

  protected readonly showSearch = computed(
    () => this.searchVisible() || this.search().trim().length > 0,
  );

  protected onSearchInput(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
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
