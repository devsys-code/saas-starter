<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter, type LocationQuery, type LocationQueryRaw } from 'vue-router';
import type { ExportPayload } from '../../../cor/export';
import { ApiRequestError } from '../../../cor/http';
import { useI18n } from '../../../cor/i18n';
import FrmButton from '../../../utl/frm/FrmButton.vue';
import TblCrudPage from '../../../utl/tbl/TblCrudPage.vue';
import UiAlert from '../../../utl/uix/UiAlert.vue';
import UiLoading from '../../../utl/uix/UiLoading.vue';
import UiModal from '../../../utl/uix/UiModal.vue';
import TaskDetail from './tsk.detail.vue';
import TaskForm from './tsk.form.vue';
import TaskList from './tsk.list.vue';
import { taskQueries, taskService } from './tsk.service';
import { TASK_STATUS, type Task, type TaskFilter, type TaskStatus } from './tsk.type';

const INITIAL_PARAMS: TaskFilter = {
  page: 1,
  size: 10,
  ordering: '-created_at',
  search: '',
  is_active: true,
};

const ALLOWED_SIZES = new Set([10, 20, 50, 100, 500, 1000]);
const ALLOWED_ORDERING = new Set([
  'id', '-id',
  'title', '-title',
  'description', '-description',
  'status', '-status',
  'is_active', '-is_active',
  'created_at', '-created_at',
  'updated_at', '-updated_at',
  'deleted_at', '-deleted_at',
]);
const ALLOWED_STATUSES = new Set<string>(Object.values(TASK_STATUS));
const TEXT_FILTER_KEYS = [
  'title__contains', 'title__startswith', 'title__endswith', 'title__exact',
  'description__contains', 'description__startswith', 'description__endswith', 'description__exact',
] as const;
const DATE_FILTER_KEYS = [
  'created_at', 'created_at__gte', 'created_at__lte',
  'updated_at', 'updated_at__gte', 'updated_at__lte',
  'deleted_at', 'deleted_at__gte', 'deleted_at__lte',
] as const;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

function queryString(val: unknown): string | undefined {
  if (typeof val === 'string') return val;
  if (Array.isArray(val) && typeof val[0] === 'string') return val[0];
  return undefined;
}

function parseTaskFilterFromQuery(query: LocationQuery): TaskFilter {
  const next: TaskFilter = { ...INITIAL_PARAMS };

  const pageNum = Number(queryString(query.page));
  if (Number.isInteger(pageNum) && pageNum >= 1) {
    next.page = pageNum;
  }

  const sizeNum = Number(queryString(query.size));
  if (ALLOWED_SIZES.has(sizeNum)) {
    next.size = sizeNum;
  }

  const ordering = queryString(query.ordering);
  if (ordering && ALLOWED_ORDERING.has(ordering)) {
    next.ordering = ordering;
  }

  const search = queryString(query.search);
  if (search !== undefined) {
    next.search = search;
  }

  const isActive = queryString(query.is_active);
  if (isActive === 'false') {
    next.is_active = false;
  } else if (isActive === 'true') {
    next.is_active = true;
  }

  const status = queryString(query.status);
  if (status && status.trim()) {
    const valid = status
      .split(',')
      .map((s) => s.trim())
      .filter((s) => ALLOWED_STATUSES.has(s));
    if (valid.length > 0) {
      next.status = valid.join(',') as TaskStatus;
    }
  }

  const id = queryString(query.id);
  if (id && id.trim()) {
    next.id = id.trim();
  }

  for (const key of TEXT_FILTER_KEYS) {
    const val = queryString(query[key]);
    if (val && val.trim()) {
      next[key] = val;
    }
  }

  for (const key of DATE_FILTER_KEYS) {
    const val = queryString(query[key]);
    if (val && DATE_ONLY_RE.test(val.trim())) {
      next[key] = val.trim();
    }
  }

  return next;
}

function serializeTaskFilterToQuery(params: TaskFilter): LocationQueryRaw {
  const out: LocationQueryRaw = {};
  if (params.page && params.page !== INITIAL_PARAMS.page) out.page = String(params.page);
  if (params.size && params.size !== INITIAL_PARAMS.size) out.size = String(params.size);
  if (params.ordering && params.ordering !== INITIAL_PARAMS.ordering) out.ordering = params.ordering;
  if (params.search) out.search = params.search;
  if (params.is_active === false) out.is_active = 'false';
  if (params.status) out.status = params.status;
  if (params.id) out.id = params.id;
  for (const key of TEXT_FILTER_KEYS) {
    const val = params[key];
    if (typeof val === 'string' && val) out[key] = val;
  }
  for (const key of DATE_FILTER_KEYS) {
    const val = params[key];
    if (typeof val === 'string' && val) out[key] = val;
  }
  return out;
}

const { t } = useI18n();
const route = useRoute();
const router = useRouter();
const params = computed(() => parseTaskFilterFromQuery(route.query));
const formOpen = ref(false);
const editingTask = ref<Task | null>(null);
const detailTarget = ref<{ id: string; isActive: boolean } | null>(null);
const confirmAction = ref<{ type: 'delete' | 'restore'; task: Task } | null>(null);
const selectionResetTick = ref(0);
const bannerError = ref<string | null>(null);
const formError = ref<string | null>(null);
const isExporting = ref(false);

const listQuery = taskQueries.useList(params);
const detailQuery = taskQueries.useDetail(
  () => detailTarget.value?.id ?? null,
  () => detailTarget.value?.isActive ?? true,
);
const createMutation = taskQueries.useCreate();
const updateMutation = taskQueries.useUpdate();
const deleteMutation = taskQueries.useDelete();
const restoreMutation = taskQueries.useRestore();

function extractError(err: unknown): string {
  return err instanceof ApiRequestError || err instanceof Error ? err.message : t('error.generic');
}

function handleParamsChange(patch: Partial<TaskFilter>) {
  void router.replace({ query: serializeTaskFilterToQuery({ ...params.value, ...patch }) });
}

function handleClearFilters() {
  void router.replace({
    query: serializeTaskFilterToQuery({
      ...INITIAL_PARAMS,
      page: 1,
      size: params.value.size,
      ordering: params.value.ordering,
    }),
  });
}

async function handleSubmitForm(payload: Partial<Task>) {
  formError.value = null;
  try {
    if (editingTask.value?.id) {
      await updateMutation.mutateAsync({
        id: editingTask.value.id,
        payload,
      });
    } else {
      await createMutation.mutateAsync(payload);
    }
    formOpen.value = false;
    editingTask.value = null;
  } catch (err) {
    formError.value = extractError(err);
  }
}

function handleDelete(task: Task) {
  if (!task.id) return;
  confirmAction.value = { type: 'delete', task };
}

function handleRestore(task: Task) {
  if (!task.id) return;
  confirmAction.value = { type: 'restore', task };
}

async function executeConfirm() {
  const action = confirmAction.value;
  if (!action?.task.id) return;
  confirmAction.value = null;
  bannerError.value = null;
  try {
    if (action.type === 'delete') {
      await deleteMutation.mutateAsync(action.task.id);
    } else {
      await restoreMutation.mutateAsync(action.task.id);
    }
    selectionResetTick.value += 1;
    if (detailTarget.value?.id === action.task.id) detailTarget.value = null;
  } catch (err) {
    bannerError.value = extractError(err);
  }
}

async function handleExport(payload: ExportPayload, selectedIds: string[]) {
  bannerError.value = null;
  isExporting.value = true;
  try {
    const exportParams: TaskFilter =
      selectedIds.length > 0 ? { ...params.value, id: selectedIds.join(',') } : params.value;
    await taskService.exportTasks(
      exportParams,
      payload,
      t('task.exportEmpty'),
      (max, total) => t('table.exportLimitExceeded', { max, total }),
    );
  } catch (err) {
    bannerError.value = extractError(err);
  } finally {
    isExporting.value = false;
  }
}

const pageError = computed(
  () => bannerError.value ?? (listQuery.error.value ? extractError(listQuery.error.value) : null),
);
</script>

<template>
  <TblCrudPage :title="t('nav.tasks')">
    <div v-if="pageError" class="p-3 pb-0">
      <UiAlert variant="danger">{{ pageError }}</UiAlert>
    </div>

    <TaskList
      :data="listQuery.data.value"
      :is-loading="listQuery.isLoading.value || listQuery.isFetching.value"
      :is-exporting="isExporting"
      :params="params"
      :selection-reset-tick="selectionResetTick"
      @params-change="handleParamsChange"
      @clear-filters="handleClearFilters"
      @refresh="listQuery.refetch()"
      @create="editingTask = null; formError = null; formOpen = true"
      @export="handleExport"
      @detail="
        detailTarget = $event.id
          ? { id: $event.id, isActive: $event.is_active ?? true }
          : null
      "
      @edit="editingTask = $event; formError = null; formOpen = true"
      @delete="handleDelete"
      @restore="handleRestore"
    />

    <UiModal
      :open="formOpen"
      :title="editingTask ? t('task.editTitle') : t('task.new')"
      @close="formOpen = false; editingTask = null"
    >
      <TaskForm
        :initial="editingTask"
        :submitting="createMutation.isPending.value || updateMutation.isPending.value"
        :server-error="formError"
        @submit="handleSubmitForm"
        @cancel="formOpen = false; editingTask = null"
      />
    </UiModal>

    <UiModal
      :open="Boolean(detailTarget)"
      :title="t('task.detailTitle')"
      @close="detailTarget = null"
    >
      <UiLoading v-if="detailQuery.isLoading.value" :label="t('common.loading')" />
      <UiAlert v-else-if="detailQuery.error.value" variant="danger">
        {{ extractError(detailQuery.error.value) }}
      </UiAlert>
      <TaskDetail
        v-else-if="detailQuery.data.value"
        :task="detailQuery.data.value"
        :busy="deleteMutation.isPending.value || restoreMutation.isPending.value"
        @edit="
          editingTask = detailQuery.data.value!;
          detailTarget = null;
          formError = null;
          formOpen = true;
        "
        @delete="handleDelete(detailQuery.data.value!)"
        @restore="handleRestore(detailQuery.data.value!)"
      />
    </UiModal>

    <UiModal
      :open="Boolean(confirmAction)"
      :title="t('common.confirmTitle')"
      max-width-class="max-w-sm"
      @close="confirmAction = null"
    >
      <div v-if="confirmAction" class="flex flex-col gap-4 py-1">
        <p class="text-sm text-foreground">
          {{ confirmAction.type === 'delete' ? t('common.confirmDelete') : t('common.confirmRestore') }}
        </p>
        <div class="flex justify-end gap-2">
          <FrmButton variant="ghost" size="sm" @click="confirmAction = null">
            {{ t('common.cancel') }}
          </FrmButton>
          <FrmButton
            :variant="confirmAction.type === 'delete' ? 'danger' : 'primary'"
            size="sm"
            @click="executeConfirm"
          >
            {{ t('common.confirm') }}
          </FrmButton>
        </div>
      </div>
    </UiModal>
  </TblCrudPage>
</template>
