<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import type { ExportFormat, ExportPayload } from '../../cor/export';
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

const search = defineModel<string>('search', { default: '' });
const searchVisible = ref(Boolean(search.value));
const exportOpen = ref(false);
const exportRef = ref<HTMLElement | null>(null);
const selectedFormats = ref<Set<ExportFormat>>(new Set());

const showSearch = computed(() => searchVisible.value || search.value.trim().length > 0);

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
onBeforeUnmount(() => window.removeEventListener('mousedown', onOutside));
</script>

<template>
  <div class="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border bg-surface px-3">
    <div class="flex min-w-0 flex-1 items-center gap-2">
      <input
        v-model="search"
        type="search"
        :placeholder="searchPlaceholder"
        :aria-label="searchPlaceholder"
        :class="[
          'h-7 rounded-md border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted transition-opacity duration-150 focus:outline-none focus:ring-1 focus:ring-primary',
          showSearch ? 'min-w-0 flex-1 opacity-100' : 'pointer-events-none w-0 flex-1 border-transparent opacity-0',
        ]"
      />

      <button
        v-if="activeFilterCount > 0 || search.trim().length > 0"
        type="button"
        class="inline-flex h-6 shrink-0 items-center gap-1 rounded px-1.5 text-[11px] font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
        @click="emit('clearFilters')"
      >
        <UiIcon name="close" :size="12" />
        <span>Limpiar</span>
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
        :label="isActive ? 'Ver eliminados' : 'Ver activos'"
        :size="14"
        :extra-class="`bg-transparent hover:bg-transparent ${!isActive ? 'text-danger hover:text-danger' : 'text-primary hover:text-primary-hover'}`"
        @click="emit('isActiveChange', !isActive)"
      />

      <div ref="exportRef" class="relative inline-flex items-center">
        <UiIconButton
          name="download"
          label="Exportar"
          :size="14"
          :spin="isExporting"
          :disabled="isExporting"
          :extra-class="`bg-transparent hover:bg-transparent ${exportOpen ? 'text-primary-hover' : 'text-primary hover:text-primary-hover'}`"
          @click="exportOpen = !exportOpen"
        />

        <div
          v-if="exportOpen"
          role="menu"
          class="absolute top-full right-0 z-40 mt-1.5 w-52 rounded-xl border border-border bg-surface p-3 shadow-lg"
        >
          <div class="mb-2 text-xs text-muted">
            {{ selectedCount > 0 ? `${selectedCount} seleccionados` : 'Todos los registros' }}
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
              aria-label="Cerrar exportación"
              class="inline-flex flex-1 items-center justify-center rounded-md border border-border px-2 py-1.5 text-muted hover:bg-secondary"
              @click="closeExport"
            >
              <UiIcon name="close" :size="13" />
            </button>
            <button
              type="button"
              :disabled="selectedFormats.size === 0 || isExporting"
              aria-label="Descargar archivos"
              title="Descargar individual"
              class="inline-flex flex-1 items-center justify-center rounded-md bg-primary px-2 py-1.5 text-primary-foreground hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
              @click="emitExport(false)"
            >
              <UiIcon name="download" :size="13" />
            </button>
            <button
              type="button"
              :disabled="selectedFormats.size === 0 || isExporting"
              aria-label="Descargar ZIP"
              title="Comprimir en ZIP"
              class="inline-flex flex-1 items-center justify-center rounded-md bg-primary px-2 py-1.5 text-primary-foreground hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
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
            ? 'Quitar filtro por selección'
            : selectedCount > 0
              ? `Filtrar ${selectedCount} seleccionados`
              : 'Selecciona filas para filtrar'
        "
        :size="14"
        :extra-class="`bg-transparent hover:bg-transparent ${idFilterActive || selectedCount > 0 ? 'text-primary-hover' : 'text-primary hover:text-primary-hover'}`"
        @click="emit('toggleIdFilter')"
      />

      <UiIconButton
        name="refresh"
        label="Actualizar"
        :size="14"
        :spin="isLoading"
        :disabled="isLoading"
        extra-class="bg-transparent text-primary hover:bg-transparent hover:text-primary-hover"
        @click="emit('refresh')"
      />

      <UiIconButton
        name="plus"
        label="Crear"
        :size="14"
        extra-class="bg-transparent text-primary hover:bg-transparent hover:text-primary-hover"
        @click="emit('create')"
      />
    </div>
  </div>
</template>
