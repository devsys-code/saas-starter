<script setup lang="ts">
import { computed, ref } from 'vue';
import type { ExportPayload } from '../../../cor/export';
import { ApiRequestError } from '../../../cor/http';
import { useI18n } from '../../../cor/i18n';
import TblCrudPage from '../../../utl/tbl/TblCrudPage.vue';
import UiAlert from '../../../utl/uix/UiAlert.vue';
import UiLoading from '../../../utl/uix/UiLoading.vue';
import UiModal from '../../../utl/uix/UiModal.vue';
import TaskDetail from './tsk.detail.vue';
import TaskForm from './tsk.form.vue';
import TaskList from './tsk.list.vue';
import { taskQueries, taskService } from './tsk.service';
import type { Task, TaskFilter } from './tsk.type';

const INITIAL_PARAMS: TaskFilter = {
  page: 1,
  size: 10,
  ordering: '-created_at',
  search: '',
  is_active: true,
};

const { t } = useI18n();
const params = ref<TaskFilter>({ ...INITIAL_PARAMS });
const formOpen = ref(false);
const editingTask = ref<Task | null>(null);
const detailTarget = ref<{ id: string; isActive: boolean } | null>(null);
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
  params.value = { ...params.value, ...patch };
}

function handleClearFilters() {
  params.value = {
    ...INITIAL_PARAMS,
    page: 1,
    size: params.value.size,
    ordering: params.value.ordering,
  };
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

async function handleDelete(task: Task) {
  if (!task.id || !window.confirm(t('common.confirmDelete'))) return;
  bannerError.value = null;
  try {
    await deleteMutation.mutateAsync(task.id);
    if (detailTarget.value?.id === task.id) detailTarget.value = null;
  } catch (err) {
    bannerError.value = extractError(err);
  }
}

async function handleRestore(task: Task) {
  if (!task.id || !window.confirm(t('common.confirmRestore'))) return;
  bannerError.value = null;
  try {
    await restoreMutation.mutateAsync(task.id);
    if (detailTarget.value?.id === task.id) detailTarget.value = null;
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
    await taskService.exportTasks(exportParams, payload, t('task.exportEmpty'));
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
  </TblCrudPage>
</template>
