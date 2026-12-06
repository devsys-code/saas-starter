import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Observable, Subject, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { PaginatedResult } from '../../../cor/ser/models';
import { AppIcon } from '../uix/icon';

let nextSelectFilterId = 0;

@Component({
  selector: 'app-select-filter',
  imports: [AppIcon],
  host: {
    class: 'block space-y-1',
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    @if (label()) {
      <label [attr.for]="triggerId" class="block text-[11px] font-medium text-muted-foreground">
        {{ label() }}
        @if (required()) {
          <span class="ml-0.5 text-danger">*</span>
        }
      </label>
    }

    <div class="relative" #containerEl>
      <div
        [class]="
          'flex h-[25px] w-full items-center justify-between gap-1 rounded border bg-surface px-2 text-xs text-foreground ' +
          (error() ? 'border-danger' : 'border-input')
        "
      >
        <button
          [id]="triggerId"
          type="button"
          [disabled]="disabled()"
          (click)="toggle($event)"
          [attr.aria-expanded]="open()"
          aria-haspopup="listbox"
          class="flex h-full min-w-0 flex-1 cursor-pointer items-center justify-between gap-1 text-left focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span class="truncate" [class.text-muted]="!selectedLabel()">
            {{ selectedLabel() || placeholder() || i18n.t('common.select') }}
          </span>
        </button>

        <div class="flex shrink-0 items-center gap-1">
          @if (clearable() && value()) {
            <button
              type="button"
              (click)="clear($event)"
              [attr.aria-label]="i18n.t('common.clear')"
              class="cursor-pointer rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <app-icon name="x" [size]="11" />
            </button>
          }
          <button
            type="button"
            tabindex="-1"
            (click)="toggle($event)"
            class="cursor-pointer text-muted-foreground"
          >
            <app-icon [name]="open() ? 'chevron-up' : 'chevron-down'" [size]="12" />
          </button>
        </div>
      </div>

      @if (open()) {
        <div
          (click)="$event.stopPropagation()"
          class="animate-fade-in absolute left-0 top-full z-50 mt-1 w-full rounded-lg border border-border bg-popover p-1.5 text-popover-foreground shadow-lg"
        >
          <div class="relative mb-1.5">
            <app-icon
              name="search"
              [size]="12"
              class="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="text"
              [value]="searchTerm()"
              (input)="onSearchInput($any($event.target).value)"
              [placeholder]="searchPlaceholder() || i18n.t('common.search')"
              class="h-[25px] w-full rounded border border-input bg-surface pl-6 pr-2 text-xs text-foreground placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div role="listbox" class="global-scroll max-h-40 overflow-y-auto">
            @if (loading()) {
              <div class="flex items-center justify-center gap-1.5 py-2 text-[11px] text-muted">
                <app-icon name="loader-2" [size]="12" [spin]="true" />
                <span>{{ i18n.t('common.loading') }}</span>
              </div>
            } @else if (options().length === 0) {
              <p class="py-2 text-center text-[11px] text-muted">{{ i18n.t('common.noResults') }}</p>
            } @else {
              @for (item of options(); track item.id) {
                <button
                  type="button"
                  role="option"
                  [attr.aria-selected]="value() === item.id"
                  (click)="selectItem(item)"
                  [class]="
                    'flex w-full cursor-pointer items-center justify-between gap-2 rounded px-2 py-1 text-left text-xs transition-colors ' +
                    (value() === item.id
                      ? 'bg-primary/10 font-medium text-primary'
                      : 'text-foreground hover:bg-accent')
                  "
                >
                  <span class="truncate">{{ getOptionLabel()(item) }}</span>
                  @if (getOptionDescription(); as descFn) {
                    <span class="shrink-0 text-[10px] text-muted">{{ descFn(item) }}</span>
                  }
                </button>
              }
            }
          </div>
        </div>
      }
    </div>

    @if (error()) {
      <p class="text-[11px] text-danger">{{ error() }}</p>
    }
  `,
})
export class SelectFilter<T extends { id: string }> {
  readonly i18n = inject(I18nService);
  protected readonly triggerId = `select-filter-${++nextSelectFilterId}`;
  private readonly containerRef = viewChild<ElementRef<HTMLElement>>('containerEl');

  readonly label = input('');
  readonly required = input(false);
  readonly disabled = input(false);
  readonly clearable = input(false);
  readonly placeholder = input('');
  readonly searchPlaceholder = input('');
  readonly error = input<string | undefined>(undefined);
  readonly value = input<string | null>(null);
  readonly fetchList = input.required<(params: Record<string, string>) => Observable<PaginatedResult<T>>>();
  readonly fetchById = input<(id: string) => Observable<T>>();
  readonly getOptionLabel = input.required<(item: T) => string>();
  readonly getOptionDescription = input<((item: T) => string) | undefined>(undefined);
  readonly valueChange = output<string | null>();

  protected readonly open = signal(false);
  protected readonly loading = signal(false);
  protected readonly searchTerm = signal('');
  protected readonly options = signal<T[]>([]);
  protected readonly selectedItem = signal<T | null>(null);

  protected readonly selectedLabel = computed(() => {
    const val = this.value();
    if (!val) return '';
    const item = this.selectedItem();
    if (item && item.id === val) return this.getOptionLabel()(item);
    const inList = this.options().find((o) => o.id === val);
    return inList ? this.getOptionLabel()(inList) : val;
  });

  private readonly searchSubject = new Subject<string>();

  constructor() {
    this.searchSubject
      .pipe(
        debounceTime(200),
        distinctUntilChanged(),
        switchMap((term) => {
          this.loading.set(true);
          const params: Record<string, string> = { page: '1', size: '20', is_active: 'true' };
          if (term.trim()) params['search'] = term.trim();
          return this.fetchList()(params);
        }),
        takeUntilDestroyed(),
      )
      .subscribe({
        next: (res) => {
          this.options.set(res.results);
          this.loading.set(false);
        },
        error: () => {
          this.options.set([]);
          this.loading.set(false);
        },
      });

    effect(() => {
      const val = this.value();
      const byId = this.fetchById();
      if (!val) {
        this.selectedItem.set(null);
        return;
      }
      const existing = this.options().find((o) => o.id === val);
      if (existing) {
        this.selectedItem.set(existing);
        return;
      }
      if (byId && this.selectedItem()?.id !== val) {
        byId(val).subscribe({
          next: (item) => this.selectedItem.set(item),
          error: () => undefined,
        });
      }
    });
  }

  protected toggle(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled()) return;
    const next = !this.open();
    this.open.set(next);
    if (next && this.options().length === 0) {
      this.loadInitial();
    }
  }

  private loadInitial(): void {
    this.loading.set(true);
    this.fetchList()({ page: '1', size: '20', is_active: 'true' }).subscribe({
      next: (res) => {
        this.options.set(res.results);
        this.loading.set(false);
      },
      error: () => {
        this.options.set([]);
        this.loading.set(false);
      },
    });
  }

  protected onSearchInput(term: string): void {
    this.searchTerm.set(term);
    this.searchSubject.next(term);
  }

  protected selectItem(item: T): void {
    this.selectedItem.set(item);
    this.valueChange.emit(item.id);
    this.open.set(false);
  }

  protected clear(event: MouseEvent): void {
    event.stopPropagation();
    this.selectedItem.set(null);
    this.valueChange.emit(null);
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.open()) return;
    const container = this.containerRef()?.nativeElement;
    if (container && event.target instanceof Node && container.contains(event.target)) return;
    this.open.set(false);
  }
}
