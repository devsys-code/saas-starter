import { useCallback, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ExportPayload } from '../../../cor/export.ts';
import { ApiRequestError } from '../../../cor/http.ts';
import { useI18n } from '../../../cor/i18n-context.ts';
import { Button } from '../../../utl/frm/button.tsx';
import { CrudPage } from '../../../utl/tbl/crud-page.tsx';
import { Alert } from '../../../utl/uix/alert.tsx';
import { Loading } from '../../../utl/uix/loading.tsx';
import { Modal } from '../../../utl/uix/modal.tsx';
import { TaskDetail } from './tsk.detail.tsx';
import { TaskForm } from './tsk.form.tsx';
import { TaskList } from './tsk.list.tsx';
import { taskQueries, taskService } from './tsk.service.ts';
import { TASK_STATUS, type Task, type TaskFilter, type TaskStatus } from './tsk.type.ts';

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

function parseTaskFilterFromSearchParams(sp: URLSearchParams): TaskFilter {
  const next: TaskFilter = { ...INITIAL_PARAMS };

  const pageNum = Number(sp.get('page'));
  if (Number.isInteger(pageNum) && pageNum >= 1) {
    next.page = pageNum;
  }

  const sizeNum = Number(sp.get('size'));
  if (ALLOWED_SIZES.has(sizeNum)) {
    next.size = sizeNum;
  }

  const ordering = sp.get('ordering');
  if (ordering && ALLOWED_ORDERING.has(ordering)) {
    next.ordering = ordering;
  }

  const search = sp.get('search');
  if (search !== null) {
    next.search = search;
  }

  const isActive = sp.get('is_active');
  if (isActive === 'false') {
    next.is_active = false;
  } else if (isActive === 'true') {
    next.is_active = true;
  }

  const status = sp.get('status');
  if (status && status.trim()) {
    const valid = status
      .split(',')
      .map((s) => s.trim())
      .filter((s) => ALLOWED_STATUSES.has(s));
    if (valid.length > 0) {
      next.status = valid.join(',') as TaskStatus;
    }
  }

  const id = sp.get('id');
  if (id && id.trim()) {
    next.id = id.trim();
  }

  for (const key of TEXT_FILTER_KEYS) {
    const val = sp.get(key);
    if (val && val.trim()) {
      next[key] = val;
    }
  }

  for (const key of DATE_FILTER_KEYS) {
    const val = sp.get(key);
    if (val && DATE_ONLY_RE.test(val.trim())) {
      next[key] = val.trim();
    }
  }

  return next;
}

function serializeTaskFilterToSearchParams(params: TaskFilter): URLSearchParams {
  const out = new URLSearchParams();
  if (params.page && params.page !== INITIAL_PARAMS.page) out.set('page', String(params.page));
  if (params.size && params.size !== INITIAL_PARAMS.size) out.set('size', String(params.size));
  if (params.ordering && params.ordering !== INITIAL_PARAMS.ordering) out.set('ordering', params.ordering);
  if (params.search) out.set('search', params.search);
  if (params.is_active === false) out.set('is_active', 'false');
  if (params.status) out.set('status', params.status);
  if (params.id) out.set('id', params.id);
  for (const key of TEXT_FILTER_KEYS) {
    const val = params[key];
    if (typeof val === 'string' && val) out.set(key, val);
  }
  for (const key of DATE_FILTER_KEYS) {
    const val = params[key];
    if (typeof val === 'string' && val) out.set(key, val);
  }
  return out;
}

export default function TaskPage() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const params = useMemo(() => parseTaskFilterFromSearchParams(searchParams), [searchParams]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [detailTarget, setDetailTarget] = useState<{ id: string; isActive: boolean } | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ type: 'delete' | 'restore'; task: Task } | null>(null);
  const [selectionResetTick, setSelectionResetTick] = useState(0);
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

  const handleParamsChange = useCallback(
    (patch: Partial<TaskFilter>) => {
      const next = { ...params, ...patch };
      setSearchParams(serializeTaskFilterToSearchParams(next), { replace: true });
    },
    [params, setSearchParams],
  );

  const handleClearFilters = useCallback(() => {
    const next: TaskFilter = {
      ...INITIAL_PARAMS,
      page: 1,
      size: params.size,
      ordering: params.ordering,
    };
    setSearchParams(serializeTaskFilterToSearchParams(next), { replace: true });
  }, [params.ordering, params.size, setSearchParams]);

  const extractError = (err: unknown) =>
    err instanceof ApiRequestError || err instanceof Error ? err.message : t('error.generic');

  const savingRef = useRef(false);

  const handleSubmitForm = async (payload: Partial<Task>) => {
    if (savingRef.current) return;
    savingRef.current = true;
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
    } finally {
      savingRef.current = false;
    }
  };

  const handleDelete = (task: Task) => {
    if (!task.id) return;
    setConfirmAction({ type: 'delete', task });
  };

  const handleRestore = (task: Task) => {
    if (!task.id) return;
    setConfirmAction({ type: 'restore', task });
  };

  const executeConfirm = async () => {
    if (!confirmAction?.task.id) return;
    const action = confirmAction;
    setConfirmAction(null);
    setBannerError(null);
    try {
      if (action.type === 'delete') {
        await deleteMutation.mutateAsync(action.task.id!);
      } else {
        await restoreMutation.mutateAsync(action.task.id!);
      }
      setSelectionResetTick((n) => n + 1);
      if (detailTarget?.id === action.task.id) setDetailTarget(null);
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
      await taskService.exportTasks(
        exportParams,
        payload,
        t('task.exportEmpty'),
        (max, total) => t('table.exportLimitExceeded', { max, total }),
      );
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
        selectionResetTick={selectionResetTick}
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
        onDelete={(task) => handleDelete(task)}
        onRestore={(task) => handleRestore(task)}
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
            onDelete={() => handleDelete(detailQuery.data!)}
            onRestore={() => handleRestore(detailQuery.data!)}
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(confirmAction)}
        title={t('common.confirmTitle')}
        maxWidthClass="max-w-sm"
        onClose={() => setConfirmAction(null)}
      >
        {confirmAction ? (
          <div className="flex flex-col gap-4 py-1">
            <p className="text-sm text-foreground">
              {confirmAction.type === 'delete'
                ? t('common.confirmDelete')
                : t('common.confirmRestore')}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirmAction(null)}>
                {t('common.cancel')}
              </Button>
              <Button
                variant={confirmAction.type === 'delete' ? 'danger' : 'primary'}
                size="sm"
                onClick={() => void executeConfirm()}
              >
                {t('common.confirm')}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </CrudPage>
  );
}
