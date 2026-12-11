import { useCallback, useState } from 'react';
import type { ExportPayload } from '../../../cor/export.ts';
import { ApiRequestError } from '../../../cor/http.ts';
import { useI18n } from '../../../cor/i18n.tsx';
import { CrudPage } from '../../../utl/tbl/crud-page.tsx';
import { Alert } from '../../../utl/uix/alert.tsx';
import { Loading } from '../../../utl/uix/loading.tsx';
import { Modal } from '../../../utl/uix/modal.tsx';
import { TaskDetail } from './tsk.detail.tsx';
import { TaskForm } from './tsk.form.tsx';
import { TaskList } from './tsk.list.tsx';
import { taskQueries, taskService } from './tsk.service.ts';
import type { Task, TaskFilter } from './tsk.type.ts';

const INITIAL_PARAMS: TaskFilter = {
  page: 1,
  size: 10,
  ordering: '-created_at',
  search: '',
  is_active: true,
};

export default function TaskPage() {
  const { t } = useI18n();
  const [params, setParams] = useState<TaskFilter>(INITIAL_PARAMS);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [detailTarget, setDetailTarget] = useState<{ id: string; isActive: boolean } | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const listQuery = taskQueries.useList(params);
  const detailQuery = taskQueries.useDetail(
    detailTarget?.id ?? null,
    detailTarget?.isActive ?? true,
  );
  const createMutation = taskQueries.useCreate();
  const updateMutation = taskQueries.useUpdate();
  const deleteMutation = taskQueries.useDelete();
  const restoreMutation = taskQueries.useRestore();

  const handleParamsChange = useCallback((patch: Partial<TaskFilter>) => {
    setParams((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleClearFilters = useCallback(() => {
    setParams((prev) => ({
      ...INITIAL_PARAMS,
      page: 1,
      size: prev.size,
      ordering: prev.ordering,
    }));
  }, []);

  const extractError = (err: unknown) =>
    err instanceof ApiRequestError || err instanceof Error ? err.message : t('error.generic');

  const handleSubmitForm = async (payload: Partial<Task>) => {
    setFormError(null);
    try {
      if (editingTask?.id) {
        await updateMutation.mutateAsync({ id: editingTask.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setFormOpen(false);
      setEditingTask(null);
    } catch (err) {
      setFormError(extractError(err));
    }
  };

  const handleDelete = async (task: Task) => {
    if (!task.id || !window.confirm(t('common.confirmDelete'))) return;
    setBannerError(null);
    try {
      await deleteMutation.mutateAsync(task.id);
      if (detailTarget?.id === task.id) setDetailTarget(null);
    } catch (err) {
      setBannerError(extractError(err));
    }
  };

  const handleRestore = async (task: Task) => {
    if (!task.id || !window.confirm(t('common.confirmRestore'))) return;
    setBannerError(null);
    try {
      await restoreMutation.mutateAsync(task.id);
      if (detailTarget?.id === task.id) setDetailTarget(null);
    } catch (err) {
      setBannerError(extractError(err));
    }
  };

  const handleExport = async (payload: ExportPayload, selectedIds: string[]) => {
    setBannerError(null);
    setIsExporting(true);
    try {
      const exportParams: TaskFilter =
        selectedIds.length > 0 ? { ...params, id: selectedIds.join(',') } : params;
      await taskService.exportTasks(exportParams, payload, t('task.exportEmpty'));
    } catch (err) {
      setBannerError(extractError(err));
    } finally {
      setIsExporting(false);
    }
  };

  const pageError = bannerError ?? (listQuery.error ? extractError(listQuery.error) : null);

  return (
    <CrudPage title={t('nav.tasks')}>
      {pageError && (
        <div className="p-3 pb-0">
          <Alert variant="danger">{pageError}</Alert>
        </div>
      )}

      <TaskList
        data={listQuery.data}
        isLoading={listQuery.isLoading || listQuery.isFetching}
        isExporting={isExporting}
        params={params}
        onParamsChange={handleParamsChange}
        onClearFilters={handleClearFilters}
        onRefresh={() => void listQuery.refetch()}
        onCreate={() => {
          setEditingTask(null);
          setFormError(null);
          setFormOpen(true);
        }}
        onExport={(payload, selectedIds) => void handleExport(payload, selectedIds)}
        onDetail={(task) =>
          task.id && setDetailTarget({ id: task.id, isActive: task.is_active ?? true })
        }
        onEdit={(task) => {
          setEditingTask(task);
          setFormError(null);
          setFormOpen(true);
        }}
        onDelete={(task) => void handleDelete(task)}
        onRestore={(task) => void handleRestore(task)}
      />

      <Modal
        open={formOpen}
        title={editingTask ? t('task.editTitle') : t('task.new')}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
      >
        <TaskForm
          key={editingTask?.id ?? 'new'}
          initial={editingTask}
          submitting={createMutation.isPending || updateMutation.isPending}
          serverError={formError}
          onSubmit={(payload) => void handleSubmitForm(payload)}
          onCancel={() => {
            setFormOpen(false);
            setEditingTask(null);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(detailTarget)}
        title={t('task.detailTitle')}
        onClose={() => setDetailTarget(null)}
      >
        {detailQuery.isLoading ? (
          <Loading label={t('common.loading')} />
        ) : detailQuery.error ? (
          <Alert variant="danger">{extractError(detailQuery.error)}</Alert>
        ) : detailQuery.data ? (
          <TaskDetail
            task={detailQuery.data}
            busy={deleteMutation.isPending || restoreMutation.isPending}
            onEdit={() => {
              const target = detailQuery.data!;
              setDetailTarget(null);
              setEditingTask(target);
              setFormError(null);
              setFormOpen(true);
            }}
            onDelete={() => void handleDelete(detailQuery.data!)}
            onRestore={() => void handleRestore(detailQuery.data!)}
          />
        ) : null}
      </Modal>
    </CrudPage>
  );
}
