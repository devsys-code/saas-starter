<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import type { ExportFormat, ExportPayload } from '../../cor/export';
import { useI18n } from '../../cor/i18n';
import { EXPORT_PRIMARY_BTN_CLASS, TOOLBAR_PRIMARY_ICON_CLASS } from '../ui/classes';
import UiBadge from '../uix/UiBadge.vue';
import UiIcon, { type IconName } from '../uix/UiIcon.vue';
import UiIconButton from '../uix/UiIconButton.vue';

const FORMAT_OPTIONS: { key: ExportFormat; label: string; icon: IconName }[] = [
  { key: 'excel', label: 'Excel', icon: 'fileSpreadsheet' },
  { key: 'pdf', label: 'PDF', icon: 'fileText' },
  { key: 'xml', label: 'XML', icon: 'fileCode' },
  { key: 'csv', label: 'CSV', icon: 'file' },
];

const props = defineProps<{
  searchPlaceholder: string;
  isActive: boolean;
  activeFilterCount: number;
  selectedCount: number;
  idFilterActive: boolean;
  isLoading: boolean;
  isExporting: boolean;
}>();

const emit = defineEmits<{
  isActiveChange: [isActive: boolean];
  clearFilters: [];
  toggleIdFilter: [];
  refresh: [];
  create: [];
  export: [payload: ExportPayload];
}>();

const { t } = useI18n();
const searchId = useId();
const search = defineModel<string>('search', { default: '' });
const draftSearch = ref(search.value);
const searchVisible = ref(Boolean(search.value));
const exportOpen = ref(false);
const exportRef = ref<HTMLElement | null>(null);
const selectedFormats = ref<Set<ExportFormat>>(new Set());
let searchTimer: ReturnType<typeof setTimeout> | undefined;

watch(search, (val) => {
  draftSearch.value = val;
});

function clearSearchTimer() {
  if (searchTimer !== undefined) {
    clearTimeout(searchTimer);
    searchTimer = undefined;
  }
}

function onSearchInput(event: Event) {
  const val = (event.target as HTMLInputElement).value;
  draftSearch.value = val;
  clearSearchTimer();
  searchTimer = setTimeout(() => {
    searchTimer = undefined;
    if (val !== search.value) {
      search.value = val;
    }
  }, 300);
}

function onClearFilters() {
  clearSearchTimer();
  draftSearch.value = '';
  emit('clearFilters');
}

const showSearch = computed(
  () => searchVisible.value || draftSearch.value.trim().length > 0 || search.value.trim().length > 0,
);

function closeExport() {
  exportOpen.value = false;
  selectedFormats.value = new Set();
}

function toggleFormat(fmt: ExportFormat) {
  const next = new Set(selectedFormats.value);
  if (next.has(fmt)) next.delete(fmt);
  else next.add(fmt);
  selectedFormats.value = next;
}

function emitExport(compressed: boolean) {
  if (selectedFormats.value.size === 0 || props.isExporting) return;
  emit('export', { formats: Array.from(selectedFormats.value), compressed });
  closeExport();
}

function onOutside(e: MouseEvent) {
  if (exportOpen.value && exportRef.value && !exportRef.value.contains(e.target as Node)) {
    closeExport();
  }
}

onMounted(() => window.addEventListener('mousedown', onOutside));
onBeforeUnmount(() => {
  window.removeEventListener('mousedown', onOutside);
  clearSearchTimer();
});
</script>

<template>
  <div class="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border bg-surface px-3">
    <div class="flex min-w-0 flex-1 items-center gap-2">
      <label :for="searchId" class="sr-only">{{ searchPlaceholder }}</label>
      <input
        :id="searchId"
        :value="draftSearch"
        type="search"
        :placeholder="searchPlaceholder"
        :class="[
          'h-7 rounded-md border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted transition-opacity duration-150 focus:outline-none focus:ring-1 focus:ring-primary',
          showSearch ? 'min-w-0 flex-1 opacity-100' : 'pointer-events-none w-0 flex-1 border-transparent opacity-0',
        ]"
        @input="onSearchInput"
      />

      <button
        v-if="activeFilterCount > 0 || draftSearch.trim().length > 0 || search.trim().length > 0"
        type="button"
        class="inline-flex h-6 shrink-0 items-center gap-1 rounded px-1.5 text-2xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
        @click="onClearFilters"
      >
        <UiIcon name="close" :size="12" />
        <span>{{ t('common.clear') }}</span>
        <UiBadge v-if="activeFilterCount > 0" variant="primary">{{ activeFilterCount }}</UiBadge>
      </button>
    </div>

    <div class="ml-auto flex shrink-0 items-center gap-2.5">
      <UiIconButton
        name="search"
        :label="searchPlaceholder"
        :size="14"
        :extra-class="`bg-transparent hover:bg-transparent ${searchVisible ? 'text-primary-hover' : 'text-primary hover:text-primary-hover'}`"
        @click="searchVisible = !searchVisible"
      />

      <UiIconButton
        :name="isActive ? 'toggleLeft' : 'toggleRight'"
        :label="isActive ? t('table.viewDeleted') : t('table.viewActive')"
        :size="14"
        :extra-class="`bg-transparent hover:bg-transparent ${!isActive ? 'text-danger hover:text-danger' : 'text-primary hover:text-primary-hover'}`"
        @click="emit('isActiveChange', !isActive)"
      />

      <div ref="exportRef" class="relative inline-flex items-center gap-1">
        <UiBadge v-if="selectedCount > 0" variant="primary">{{ selectedCount }}</UiBadge>
        <UiIconButton
          name="download"
          :label="t('common.export')"
          :size="14"
          :spin="isExporting"
          :disabled="isExporting"
          :extra-class="`bg-transparent hover:bg-transparent ${exportOpen ? 'text-primary-hover' : 'text-primary hover:text-primary-hover'}`"
          @click="exportOpen = !exportOpen"
        />

        <div
          v-if="exportOpen"
          role="menu"
          class="absolute top-full right-0 z-40 mt-1.5 w-52 animate-fade-in rounded-xl border border-border bg-surface p-3 shadow-lg"
        >
          <div class="mb-2 text-xs text-muted">
            {{ selectedCount > 0 ? t('table.selectedCount', { count: selectedCount }) : t('table.allRecords') }}
          </div>

          <div class="grid grid-cols-2 gap-1.5">
            <label
              v-for="fmt in FORMAT_OPTIONS"
              :key="fmt.key"
              class="flex cursor-pointer select-none items-center gap-2 rounded-lg border border-border px-2 py-1.5 text-xs text-foreground hover:bg-secondary/70"
            >
              <input
                type="checkbox"
                :checked="selectedFormats.has(fmt.key)"
                class="size-3 rounded border-input accent-primary"
                @change="toggleFormat(fmt.key)"
              />
              <UiIcon :name="fmt.icon" :size="13" class-name="text-muted-foreground" />
              <span>{{ fmt.label }}</span>
            </label>
          </div>

          <div class="mt-2.5 flex gap-1.5">
            <button
              type="button"
              :aria-label="t('table.closeExport')"
              class="inline-flex flex-1 items-center justify-center rounded-md border border-border px-2 py-1.5 text-muted hover:bg-secondary"
              @click="closeExport"
            >
              <UiIcon name="close" :size="13" />
            </button>
            <button
              type="button"
              :disabled="selectedFormats.size === 0 || isExporting"
              :aria-label="t('table.downloadFiles')"
              :title="t('table.downloadSingle')"
              :class="EXPORT_PRIMARY_BTN_CLASS"
              @click="emitExport(false)"
            >
              <UiIcon name="download" :size="13" />
            </button>
            <button
              type="button"
              :disabled="selectedFormats.size === 0 || isExporting"
              :aria-label="t('table.downloadZip')"
              :title="t('table.compressZip')"
              :class="EXPORT_PRIMARY_BTN_CLASS"
              @click="emitExport(true)"
            >
              <UiIcon name="archive" :size="13" />
            </button>
          </div>
        </div>
      </div>

      <UiIconButton
        name="listChecks"
        :label="
          idFilterActive
            ? t('table.clearIdFilter')
            : selectedCount > 0
              ? t('table.filterSelected', { count: selectedCount })
              : t('table.selectRowsToFilter')
        "
        :size="14"
        :extra-class="`bg-transparent hover:bg-transparent ${idFilterActive || selectedCount > 0 ? 'text-primary-hover' : 'text-primary hover:text-primary-hover'}`"
        @click="emit('toggleIdFilter')"
      />

      <UiIconButton
        name="refresh"
        :label="t('common.refresh')"
        :size="14"
        :spin="isLoading"
        :disabled="isLoading"
        :extra-class="TOOLBAR_PRIMARY_ICON_CLASS"
        @click="emit('refresh')"
      />

      <UiIconButton
        name="plus"
        :label="t('common.create')"
        :size="14"
        :extra-class="TOOLBAR_PRIMARY_ICON_CLASS"
        @click="emit('create')"
      />
    </div>
  </div>
</template>
