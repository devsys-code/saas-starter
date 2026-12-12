<script setup lang="ts">
import { useI18n } from '../../cor/i18n';
import FrmSelect from '../frm/FrmSelect.vue';
import UiIconButton from '../uix/UiIconButton.vue';

const { t } = useI18n();

const SIZE_OPTIONS = [
  { value: '10', label: '10' },
  { value: '20', label: '20' },
  { value: '50', label: '50' },
  { value: '100', label: '100' },
  { value: '500', label: '500' },
  { value: '1000', label: '1000' },
];

defineProps<{
  count: number;
  page: number;
  size: number;
  last: number;
  showingText: string;
  sizeLabel: string;
  prevLabel: string;
  nextLabel: string;
}>();

const emit = defineEmits<{
  pageChange: [page: number];
  sizeChange: [size: number];
}>();
</script>

<template>
  <div class="flex min-h-6.5 shrink-0 flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-slate-100 px-2 py-0.5 text-2xs leading-none text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 sm:px-3">
    <div class="flex items-center gap-1">
      <span>{{ sizeLabel }}:</span>
      <FrmSelect
        :aria-label="sizeLabel"
        :model-value="String(size)"
        :options="SIZE_OPTIONS"
        extra-class="h-4.5 w-16 rounded border border-border bg-surface px-1 text-2xs"
        @update:model-value="emit('sizeChange', Number($event))"
      />
    </div>

    <span class="tabular-nums">{{ showingText }}</span>

    <div class="flex items-center gap-1">
      <UiIconButton
        name="chevronsLeft"
        :label="t('pagination.first')"
        :size="13"
        :disabled="page <= 1 || count === 0"
        extra-class="text-foreground!"
        @click="emit('pageChange', 1)"
      />
      <UiIconButton
        name="chevronLeft"
        :label="prevLabel"
        :size="13"
        :disabled="page <= 1 || count === 0"
        extra-class="text-foreground!"
        @click="emit('pageChange', page - 1)"
      />
      <UiIconButton
        name="chevronRight"
        :label="nextLabel"
        :size="13"
        :disabled="page >= last || count === 0"
        extra-class="text-foreground!"
        @click="emit('pageChange', page + 1)"
      />
      <UiIconButton
        name="chevronsRight"
        :label="t('pagination.last')"
        :size="13"
        :disabled="page >= last || count === 0"
        extra-class="text-foreground!"
        @click="emit('pageChange', last)"
      />
    </div>
  </div>
</template>
