import { Component, computed, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { I18n } from '../../../cor/i18n';
import { Button } from '../../frm/button/button';
import { Icon } from '../../uix/icon/icon';
import { FILTER_DATE_INPUT_CLASS } from '../../ui/classes';

export type ColumnFilterConfig =
  | { type: 'text'; keyPrefix: string; placeholder?: string }
  | { type: 'select'; key: string; options: { value: string; label: string }[] }
  | { type: 'date'; keyPrefix: string };

@Component({
  selector: 'app-table-filter-popover',
  imports: [Button, Icon],
  host: {
    class: 'contents',
    '(window:mousedown)': 'onOutsideClick($event)',
  },
  templateUrl: './table-filter-popover.html',
})
export class TableFilterPopover {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly container = viewChild.required<ElementRef<HTMLElement>>('container');
  protected readonly i18n = inject(I18n);
  protected readonly dateInputClass = FILTER_DATE_INPUT_CLASS;

  readonly columnLabel = input.required<string>();
  readonly filter = input.required<ColumnFilterConfig>();
  readonly values = input<Record<string, string | number | boolean | undefined>>({});
  readonly applied = output<Record<string, string | undefined>>();

  protected readonly open = signal(false);
  protected readonly popoverTop = signal(0);
  protected readonly popoverLeft = signal(0);

  protected readonly textMode = signal<'contains' | 'startswith' | 'endswith' | 'exact'>('contains');
  protected readonly textDraft = signal('');
  protected readonly selectedSet = signal<Set<string>>(new Set());
  protected readonly dateExact = signal('');
  protected readonly dateGte = signal('');
  protected readonly dateLte = signal('');

  protected readonly isActive = computed(() => {
    const f = this.filter();
    const vals = this.values();
    const keys =
      f.type === 'text'
        ? [`${f.keyPrefix}__contains`, `${f.keyPrefix}__startswith`, `${f.keyPrefix}__endswith`, `${f.keyPrefix}__exact`]
        : f.type === 'select'
          ? [f.key]
          : [f.keyPrefix, `${f.keyPrefix}__gte`, `${f.keyPrefix}__lte`];
    return keys.some((k) => vals[k] !== undefined && vals[k] !== '');
  });

  protected toggle(event: MouseEvent): void {
    event.stopPropagation();
    const next = !this.open();
    if (next) {
      this.syncDrafts();
      const rect = this.container().nativeElement.getBoundingClientRect();
      this.popoverTop.set(rect.bottom + 4);
      this.popoverLeft.set(Math.min(rect.left, window.innerWidth - 252));
    }
    this.open.set(next);
  }

  private syncDrafts(): void {
    const f = this.filter();
    const vals = this.values();
    if (f.type === 'text') {
      const p = f.keyPrefix;
      const mode = vals[`${p}__startswith`]
        ? 'startswith'
        : vals[`${p}__endswith`]
          ? 'endswith'
          : vals[`${p}__exact`]
            ? 'exact'
            : 'contains';
      this.textMode.set(mode);
      this.textDraft.set(String(vals[`${p}__${mode}`] ?? ''));
    } else if (f.type === 'select') {
      const raw = String(vals[f.key] ?? '');
      this.selectedSet.set(new Set(raw ? raw.split(',').filter(Boolean) : []));
    } else {
      const p = f.keyPrefix;
      this.dateExact.set(String(vals[p] ?? ''));
      this.dateGte.set(String(vals[`${p}__gte`] ?? ''));
      this.dateLte.set(String(vals[`${p}__lte`] ?? ''));
    }
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }

  protected readonly textModeOptions = computed(() => [
    { value: 'contains' as const, label: this.i18n.t('table.filterMode.contains') },
    { value: 'startswith' as const, label: this.i18n.t('table.filterMode.startswith') },
    { value: 'endswith' as const, label: this.i18n.t('table.filterMode.endswith') },
    { value: 'exact' as const, label: this.i18n.t('table.filterMode.exact') },
  ]);

  protected setTextMode(mode: 'contains' | 'startswith' | 'endswith' | 'exact'): void {
    this.textMode.set(mode);
  }

  protected onTextInput(event: Event): void {
    this.textDraft.set((event.target as HTMLInputElement).value);
  }

  protected applyText(): void {
    const f = this.filter();
    if (f.type !== 'text') return;
    const p = f.keyPrefix;
    const patch: Record<string, string | undefined> = {
      [`${p}__contains`]: undefined,
      [`${p}__startswith`]: undefined,
      [`${p}__endswith`]: undefined,
      [`${p}__exact`]: undefined,
    };
    const val = this.textDraft().trim();
    if (val) patch[`${p}__${this.textMode()}`] = val;
    this.applied.emit(patch);
    this.open.set(false);
  }

  protected clearText(): void {
    const f = this.filter();
    if (f.type !== 'text') return;
    const p = f.keyPrefix;
    this.applied.emit({
      [`${p}__contains`]: undefined,
      [`${p}__startswith`]: undefined,
      [`${p}__endswith`]: undefined,
      [`${p}__exact`]: undefined,
    });
    this.open.set(false);
  }

  protected toggleOption(val: string): void {
    this.selectedSet.update((prev) => {
      const next = new Set(prev);
      if (next.has(val)) next.delete(val);
      else next.add(val);
      return next;
    });
  }

  protected applySelect(): void {
    const f = this.filter();
    if (f.type !== 'select') return;
    const sel = this.selectedSet();
    this.applied.emit({
      [f.key]: sel.size > 0 ? Array.from(sel).join(',') : undefined,
    });
    this.open.set(false);
  }

  protected clearSelect(): void {
    const f = this.filter();
    if (f.type !== 'select') return;
    this.applied.emit({ [f.key]: undefined });
    this.open.set(false);
  }

  protected onDateExact(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.dateExact.set(val);
    if (val) {
      this.dateGte.set('');
      this.dateLte.set('');
    }
  }

  protected onDateGte(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.dateGte.set(val);
    if (val) this.dateExact.set('');
  }

  protected onDateLte(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.dateLte.set(val);
    if (val) this.dateExact.set('');
  }

  protected applyDate(): void {
    const f = this.filter();
    if (f.type !== 'date') return;
    const p = f.keyPrefix;
    const exact = this.dateExact();
    this.applied.emit({
      [p]: exact || undefined,
      [`${p}__gte`]: exact ? undefined : this.dateGte() || undefined,
      [`${p}__lte`]: exact ? undefined : this.dateLte() || undefined,
    });
    this.open.set(false);
  }

  protected clearDate(): void {
    const f = this.filter();
    if (f.type !== 'date') return;
    const p = f.keyPrefix;
    this.applied.emit({
      [p]: undefined,
      [`${p}__gte`]: undefined,
      [`${p}__lte`]: undefined,
    });
    this.open.set(false);
  }
}
