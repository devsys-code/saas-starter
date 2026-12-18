<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { ExportPayload } from '../../../cor/export';
import type { PaginatedResponse } from '../../../cor/http';
import { useI18n } from '../../../cor/i18n';
import { computePagination, selectionFilterSignature } from '../../../utl/fnc/crud-params';
import TblCrudActions from '../../../utl/tbl/TblCrudActions.vue';
import TblFooter from '../../../utl/tbl/TblFooter.vue';
import TblHeader from '../../../utl/tbl/TblHeader.vue';
import TblTable from '../../../utl/tbl/TblTable.vue';
import TblTbody from '../../../utl/tbl/TblTbody.vue';
import TblThead, { type TableColumn } from '../../../utl/tbl/TblThead.vue';
import { ROW_CHECKBOX_CLASS } from '../../../utl/ui/classes';
import UiIcon from '../../../utl/uix/UiIcon.vue';
import UiLoading from '../../../utl/uix/UiLoading.vue';
import type { Person, PersonFilter } from './per.type';

const props = defineProps<{
  data: PaginatedResponse<Person> | undefined;
  isLoading: boolean;
  isExporting: boolean;
  params: PersonFilter;
  selectionResetTick?: number;
}>();

const emit = defineEmits<{
  paramsChange: [patch: Partial<PersonFilter>];
  clearFilters: [];
  refresh: [];
  create: [];
  export: [payload: ExportPayload, selectedIds: string[]];
  detail: [person: Person];
  edit: [person: Person];
  delete: [person: Person];
  restore: [person: Person];
}>();

const { t, formatDate } = useI18n();
const selectedIds = ref<Set<string>>(new Set());
const isActiveView = computed(() => props.params.is_active !== false);

watch(
  [() => selectionFilterSignature(props.params), () => props.selectionResetTick],
  () => {
    selectedIds.value = new Set();
  },
);

const columns = computed<TableColumn[]>(() => {
  const cols: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true },
    {
      key: 'created_at',
      label: t('person.field.createdAt'),
      sortable: true,
      filter: { type: 'date', keyPrefix: 'created_at' },
    },
    {
      key: 'updated_at',
      label: t('person.field.updatedAt'),
      sortable: true,
      filter: { type: 'date', keyPrefix: 'updated_at' },
    },
  ];
  if (!isActiveView.value) {
    cols.push({
      key: 'deleted_at',
      label: t('person.field.deletedAt'),
      sortable: true,
      filter: { type: 'date', keyPrefix: 'deleted_at' },
    });
  }
  cols.push(
    {
      key: 'email',
      label: t('user.field.email'),
    },
    {
      key: 'role',
      label: t('user.field.role'),
    },
    {
      key: 'first_name',
      label: t('person.field.firstName'),
      sortable: true,
      filter: { type: 'text', keyPrefix: 'first_name' },
    },
    {
      key: 'last_name',
      label: t('person.field.lastName'),
      sortable: true,
      filter: { type: 'text', keyPrefix: 'last_name' },
    },
    {
      key: 'phone',
      label: t('person.field.phone'),
      sortable: true,
      filter: { type: 'text', keyPrefix: 'phone' },
    },
    { key: 'is_active', label: t('person.field.isActive'), sortable: true },
  );
  return cols;
});

const IGNORED_KEYS = new Set(['page', 'size', 'ordering', 'search', 'is_active']);
const activeFilterCount = computed(
  () =>
    Object.entries(props.params).filter(
      ([k, v]) => !IGNORED_KEYS.has(k) && v !== undefined && v !== '',
    ).length,
);

const rows = computed(() => props.data?.results ?? []);
const count = computed(() => props.data?.count ?? 0);
const pagination = computed(() =>
  computePagination(
    count.value,
    props.params.page ?? 1,
    props.params.size ?? 10,
    props.data?.last,
  ),
);
const page = computed(() => pagination.value.page);
const size = computed(() => pagination.value.size);
const last = computed(() => pagination.value.last);
const from = computed(() => pagination.value.from);
const to = computed(() => pagination.value.to);
const allSelected = computed(() => rows.value.length > 0 && rows.value.every((r) => selectedIds.value.has(r.id ?? '')));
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
        <td class="h-6.5 w-10 border-r border-border px-2 py-0 text-center">
          <input
            type="checkbox"
            :aria-label="t('table.selectRow')"
            :checked="selectedIds.has(row.id ?? '')"
            :class="ROW_CHECKBOX_CLASS"
            @change="toggleRow(row.id ?? '', ($event.target as HTMLInputElement).checked)"
          />
        </td>
        <td class="h-6.5 w-20 whitespace-nowrap border-r border-border px-2 py-0 text-center align-middle">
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
        <td class="h-6.5 border-r border-border px-2 py-0 align-middle">
          <span class="whitespace-nowrap font-mono text-2xs text-foreground" :title="row.id ?? ''">
            {{ row.id ?? '—' }}
          </span>
        </td>
        <td class="h-6.5 border-r border-border px-2 py-0 align-middle">
          <span class="whitespace-nowrap" :title="formatDate(row.created_at)">
            {{ formatDate(row.created_at) }}
          </span>
        </td>
        <td class="h-6.5 border-r border-border px-2 py-0 align-middle">
          <span class="whitespace-nowrap" :title="formatDate(row.updated_at)">
            {{ formatDate(row.updated_at) }}
          </span>
        </td>
        <td v-if="!isActiveView" class="h-6.5 border-r border-border px-2 py-0 align-middle">
          <span class="whitespace-nowrap" :title="formatDate(row.deleted_at)">
            {{ formatDate(row.deleted_at) }}
          </span>
        </td>
        <td class="h-6.5 border-r border-border px-2 py-0 align-middle">
          <span class="whitespace-nowrap text-foreground">{{ row.user_email ?? '—' }}</span>
        </td>
        <td class="h-6.5 border-r border-border px-2 py-0 align-middle">
          <span class="whitespace-nowrap text-foreground">{{ row.user_role ?? '—' }}</span>
        </td>
        <td class="h-6.5 border-r border-border px-2 py-0 align-middle">
          <span
            :title="row.first_name ?? ''"
            class="block max-w-xs overflow-x-auto whitespace-nowrap text-foreground [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {{ row.first_name }}
          </span>
        </td>
        <td class="h-6.5 border-r border-border px-2 py-0 align-middle">
          <span
            :title="row.last_name ?? ''"
            class="block max-w-xs overflow-x-auto whitespace-nowrap text-foreground [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {{ row.last_name }}
          </span>
        </td>
        <td class="h-6.5 border-r border-border px-2 py-0 align-middle">
          <span
            :title="row.phone ?? ''"
            class="block max-w-xs overflow-x-auto whitespace-nowrap text-muted-foreground [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {{ row.phone ?? '—' }}
          </span>
        </td>
        <td class="h-6.5 px-2 py-0 align-middle">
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
    :showing-text="t('pagination.range', { from, to, total: count })"
    :size-label="t('pagination.size')"
    :prev-label="t('pagination.prev')"
    :next-label="t('pagination.next')"
    @page-change="emit('paramsChange', { page: $event })"
    @size-change="emit('paramsChange', { size: $event, page: 1 })"
  />
</template>
