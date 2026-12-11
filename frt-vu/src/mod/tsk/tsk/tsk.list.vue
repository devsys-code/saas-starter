<script setup lang="ts">
import { computed, ref } from 'vue';
import type { ExportPayload } from '../../../cor/export';
import type { PaginatedResponse } from '../../../cor/http';
import { useI18n } from '../../../cor/i18n';
import TblCrudActions from '../../../utl/tbl/TblCrudActions.vue';
import TblFooter from '../../../utl/tbl/TblFooter.vue';
import TblHeader from '../../../utl/tbl/TblHeader.vue';
import TblTable from '../../../utl/tbl/TblTable.vue';
import TblTbody from '../../../utl/tbl/TblTbody.vue';
import TblThead, { type TableColumn } from '../../../utl/tbl/TblThead.vue';
import UiIcon from '../../../utl/uix/UiIcon.vue';
import UiLoading from '../../../utl/uix/UiLoading.vue';
import UiStatusBadge from '../../../utl/uix/UiStatusBadge.vue';
import { TASK_STATUS, type Task, type TaskFilter } from './tsk.type';

const props = defineProps<{
  data: PaginatedResponse<Task> | undefined;
  isLoading: boolean;
  isExporting: boolean;
  params: TaskFilter;
}>();

const emit = defineEmits<{
  paramsChange: [patch: Partial<TaskFilter>];
  clearFilters: [];
  refresh: [];
  create: [];
  export: [payload: ExportPayload, selectedIds: string[]];
  detail: [task: Task];
  edit: [task: Task];
  delete: [task: Task];
  restore: [task: Task];
}>();

const { t, formatDate } = useI18n();
const selectedIds = ref<Set<string>>(new Set());

const columns = computed<TableColumn[]>(() => [
  { key: 'id', label: 'ID', sortable: true },
  {
    key: 'created_at',
    label: t('task.field.createdAt'),
    sortable: true,
    filter: { type: 'date', keyPrefix: 'created_at' },
  },
  {
    key: 'title',
    label: t('task.field.title'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'title' },
  },
  {
    key: 'description',
    label: t('task.field.description'),
    sortable: true,
    filter: { type: 'text', keyPrefix: 'description' },
  },
  {
    key: 'status',
    label: t('task.field.status'),
    sortable: true,
    filter: {
      type: 'select',
      key: 'status',
      options: [
        { value: TASK_STATUS.RED, label: t('task.status.red') },
        { value: TASK_STATUS.YELLOW, label: t('task.status.yellow') },
        { value: TASK_STATUS.GREEN, label: t('task.status.green') },
      ],
    },
  },
  { key: 'is_active', label: t('task.field.isActive'), sortable: true },
]);

const IGNORED_KEYS = new Set(['page', 'size', 'ordering', 'search', 'is_active']);
const activeFilterCount = computed(
  () =>
    Object.entries(props.params).filter(
      ([k, v]) => !IGNORED_KEYS.has(k) && v !== undefined && v !== '',
    ).length,
);

const rows = computed(() => props.data?.results ?? []);
const count = computed(() => props.data?.count ?? 0);
const page = computed(() => props.data?.page ?? props.params.page ?? 1);
const size = computed(() => props.data?.size ?? props.params.size ?? 10);
const last = computed(() => props.data?.last ?? 1);
const from = computed(() => (count.value === 0 ? 0 : (page.value - 1) * size.value + 1));
const to = computed(() => Math.min(count.value, page.value * size.value));
const allSelected = computed(() => rows.value.length > 0 && rows.value.every((r) => selectedIds.value.has(r.id ?? '')));
const isActiveView = computed(() => props.params.is_active !== false);
const idFilterActive = computed(() => Boolean(props.params.id));

function toggleAll(checked: boolean) {
  selectedIds.value = checked ? new Set(rows.value.map((r) => r.id ?? '')) : new Set();
}

function toggleRow(id: string, checked: boolean) {
  const next = new Set(selectedIds.value);
  if (checked) next.add(id);
  else next.delete(id);
  selectedIds.value = next;
}

function toggleSort(field: string) {
  const next = props.params.ordering === field ? `-${field}` : field;
  emit('paramsChange', { ordering: next, page: 1 });
}

function handleToggleIdFilter() {
  if (idFilterActive.value) {
    emit('paramsChange', { id: undefined, page: 1 });
    return;
  }
  if (selectedIds.value.size > 0) {
    emit('paramsChange', { id: Array.from(selectedIds.value).join(','), page: 1 });
  }
}
</script>

<template>
  <TblHeader
    :search="params.search ?? ''"
    :search-placeholder="t('common.search')"
    :is-active="isActiveView"
    :active-filter-count="activeFilterCount"
    :selected-count="selectedIds.size"
    :id-filter-active="idFilterActive"
    :is-loading="isLoading"
    :is-exporting="isExporting"
    @update:search="emit('paramsChange', { search: $event, page: 1 })"
    @is-active-change="emit('paramsChange', { is_active: $event, page: 1 })"
    @clear-filters="selectedIds = new Set(); emit('clearFilters')"
    @toggle-id-filter="handleToggleIdFilter"
    @refresh="emit('refresh')"
    @create="emit('create')"
    @export="emit('export', $event, Array.from(selectedIds))"
  />

  <UiLoading v-if="isLoading && !data" :label="t('common.loading')" />

  <TblTable v-else>
    <TblThead
      :columns="columns"
      :ordering="params.ordering"
      :filter-values="params"
      :actions-label="t('common.actions')"
      selectable
      :all-selected="allSelected"
      :has-rows="rows.length > 0"
      @sort="toggleSort"
      @filter-apply="emit('paramsChange', { ...$event, page: 1 })"
      @toggle-all="toggleAll"
    />
    <TblTbody
      :rows="rows"
      :col-count="columns.length + 2"
      :empty-text="t('common.noData')"
      :selected-ids="selectedIds"
    >
      <template #row="{ row }">
        <td class="h-[26px] w-10 border-r border-border px-2 py-0 text-center">
          <input
            type="checkbox"
            aria-label="Seleccionar fila"
            :checked="selectedIds.has(row.id ?? '')"
            class="size-3.5 cursor-pointer rounded border border-input bg-background accent-primary"
            @change="toggleRow(row.id ?? '', ($event.target as HTMLInputElement).checked)"
          />
        </td>
        <td class="h-[26px] w-20 whitespace-nowrap border-r border-border px-2 py-0 text-center align-middle">
          <TblCrudActions
            :is-active="row.is_active ?? true"
            :detail-label="t('common.detail')"
            :edit-label="t('common.edit')"
            :delete-label="t('common.delete')"
            :restore-label="t('common.restore')"
            @detail="emit('detail', row)"
            @edit="emit('edit', row)"
            @delete="emit('delete', row)"
            @restore="emit('restore', row)"
          />
        </td>
        <td class="h-[26px] border-r border-border px-2 py-0 align-middle">
          <span class="whitespace-nowrap font-mono text-[11px] text-foreground" :title="row.id ?? ''">
            {{ row.id ?? '—' }}
          </span>
        </td>
        <td class="h-[26px] border-r border-border px-2 py-0 align-middle">
          <span class="whitespace-nowrap" :title="formatDate(row.created_at)">
            {{ formatDate(row.created_at) }}
          </span>
        </td>
        <td class="h-[26px] border-r border-border px-2 py-0 align-middle">
          <span
            :title="row.title ?? ''"
            class="block max-w-xs overflow-x-auto whitespace-nowrap text-foreground [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {{ row.title }}
          </span>
        </td>
        <td class="h-[26px] border-r border-border px-2 py-0 align-middle">
          <span
            :title="row.description ?? ''"
            class="block max-w-xs overflow-x-auto whitespace-nowrap text-muted-foreground [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {{ row.description ?? '—' }}
          </span>
        </td>
        <td class="h-[26px] border-r border-border px-2 py-0 text-center align-middle">
          <UiStatusBadge :status="row.status ?? 'yellow'" :label="t(`task.status.${row.status ?? 'yellow'}`)" />
        </td>
        <td class="h-[26px] px-2 py-0 text-center align-middle">
          <span
            role="img"
            :title="(row.is_active ?? true) ? t('common.active') : t('common.inactive')"
            :aria-label="(row.is_active ?? true) ? t('common.active') : t('common.inactive')"
            class="flex w-full items-center justify-center"
          >
            <UiIcon
              :name="(row.is_active ?? true) ? 'check' : 'close'"
              :size="14"
              :class="(row.is_active ?? true) ? 'text-success' : 'text-danger'"
            />
          </span>
        </td>
      </template>
    </TblTbody>
  </TblTable>

  <TblFooter
    :count="count"
    :page="page"
    :size="size"
    :last="last"
    :showing-text="`${from}-${to} de ${count}`"
    :size-label="t('pagination.size')"
    :prev-label="t('pagination.prev')"
    :next-label="t('pagination.next')"
    @page-change="emit('paramsChange', { page: $event })"
    @size-change="emit('paramsChange', { size: $event, page: 1 })"
  />
</template>
