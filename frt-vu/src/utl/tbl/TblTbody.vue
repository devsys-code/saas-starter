<script setup lang="ts" generic="T extends { id?: string; is_active?: boolean; deleted_at?: string | null }">
defineProps<{
  rows: T[];
  colCount: number;
  emptyText: string;
  selectedIds?: Set<string>;
}>();
</script>

<template>
  <tbody v-if="rows.length === 0">
    <tr>
      <td :colspan="colCount" class="px-2 py-8 text-center text-xs text-muted-foreground">
        {{ emptyText }}
      </td>
    </tr>
  </tbody>
  <tbody v-else>
    <tr
      v-for="(row, idx) in rows"
      :key="row.id ?? idx"
      :class="[
        'h-[26px] border-b border-border transition-colors',
        row.id && selectedIds?.has(row.id)
          ? 'bg-primary/5 hover:bg-accent'
          : 'hover:bg-accent',
      ]"
    >
      <slot name="row" :row="row" />
    </tr>
  </tbody>
</template>
