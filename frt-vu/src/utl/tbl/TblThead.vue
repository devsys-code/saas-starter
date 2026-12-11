<script setup lang="ts">
import UiIcon from '../uix/UiIcon.vue';
import TblFilterPopover, { type ColumnFilterConfig } from './TblFilterPopover.vue';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  filter?: ColumnFilterConfig;
  className?: string;
}

withDefaults(
  defineProps<{
    columns: TableColumn[];
    ordering?: string;
    filterValues?: Record<string, string | number | boolean | undefined>;
    actionsLabel?: string;
    selectable?: boolean;
    allSelected?: boolean;
    hasRows?: boolean;
  }>(),
  { filterValues: () => ({}), selectable: false, allSelected: false, hasRows: true },
);

const emit = defineEmits<{
  sort: [field: string];
  filterApply: [patch: Record<string, string | undefined>];
  toggleAll: [checked: boolean];
}>();
</script>

<template>
  <thead class="sticky top-0 z-10 bg-slate-100 text-xs font-medium text-muted-foreground shadow-[0_1px_0_0_var(--color-border)] dark:bg-zinc-800">
    <tr class="h-[26px] border-b border-slate-200 dark:border-zinc-700">
      <th v-if="selectable" scope="col" class="h-[26px] w-10 border-r border-slate-200 px-2 py-0 text-center dark:border-zinc-700">
        <input
          type="checkbox"
          aria-label="Seleccionar todos"
          :checked="allSelected && hasRows"
          :disabled="!hasRows"
          class="size-3.5 cursor-pointer rounded border border-input bg-background accent-primary"
          @change="emit('toggleAll', ($event.target as HTMLInputElement).checked)"
        />
      </th>
      <th v-if="actionsLabel" scope="col" class="h-[26px] w-20 whitespace-nowrap border-r border-slate-200 px-2 py-0 text-center dark:border-zinc-700">
        {{ actionsLabel }}
      </th>
      <th
        v-for="(col, idx) in columns"
        :key="col.key"
        scope="col"
        :class="[
          'group/th h-[26px] whitespace-nowrap border-slate-200 px-2 py-0 dark:border-zinc-700',
          idx < columns.length - 1 ? 'border-r' : '',
          col.className,
        ]"
      >
        <div class="flex items-center gap-1.5">
          <button
            v-if="col.sortable"
            type="button"
            class="inline-flex items-center gap-1 hover:text-foreground"
            @click="emit('sort', col.key)"
          >
            <span>{{ col.label }}</span>
            <UiIcon
              :name="ordering === col.key || ordering === `-${col.key}` ? (ordering === `-${col.key}` ? 'arrowDown' : 'arrowUp') : 'sort'"
              :size="11"
              :class-name="`transition-opacity ${
                ordering === col.key || ordering === `-${col.key}`
                  ? 'text-primary opacity-100'
                  : 'text-muted opacity-0 group-hover/th:opacity-100'
              }`"
            />
          </button>
          <span v-else>{{ col.label }}</span>

          <TblFilterPopover
            v-if="col.filter"
            :column-label="col.label"
            :filter="col.filter"
            :values="filterValues"
            @apply="emit('filterApply', $event)"
          />
        </div>
      </th>
    </tr>
  </thead>
</template>
