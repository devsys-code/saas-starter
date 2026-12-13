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
import { TenantDetail } from './tnt.detail.tsx';
import { TenantForm } from './tnt.form.tsx';
import { TenantList } from './tnt.list.tsx';
import { tenantQueries, tenantService } from './tnt.service.ts';
import type { Tenant, TenantFilter } from './tnt.type.ts';

const INITIAL_PARAMS: TenantFilter = {
  page: 1,
  size: 10,
  ordering: '-created_at',
  search: '',
  is_active: true,
};

const ALLOWED_SIZES = new Set([10, 20, 50, 100, 500, 1000]);
const ALLOWED_ORDERING = new Set([
  'id', '-id',
  'name', '-name',
  'slug', '-slug',
  'is_active', '-is_active',
  'created_at', '-created_at',
  'updated_at', '-updated_at',
  'deleted_at', '-deleted_at',
]);
const TEXT_FILTER_KEYS = [
  'name__contains', 'name__startswith', 'name__endswith', 'name__exact',
  'slug__contains', 'slug__startswith', 'slug__endswith', 'slug__exact',
] as const;
const DATE_FILTER_KEYS = [
  'created_at', 'created_at__gte', 'created_at__lte',
  'updated_at', 'updated_at__gte', 'updated_at__lte',
  'deleted_at', 'deleted_at__gte', 'deleted_at__lte',
] as const;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

function parseTenantFilterFromSearchParams(sp: URLSearchParams): TenantFilter {
  const next: TenantFilter = { ...INITIAL_PARAMS };

  const pageNum = Number(sp.get('page'));
  if (Number.isInteger(pageNum) && pageNum >= 1) next.page = pageNum;

  const sizeNum = Number(sp.get('size'));
  if (ALLOWED_SIZES.has(sizeNum)) next.size = sizeNum;

  const ordering = sp.get('ordering');
  if (ordering && ALLOWED_ORDERING.has(ordering)) next.ordering = ordering;

  const search = sp.get('search');
  if (search !== null) next.search = search;

  const isActive = sp.get('is_active');
  if (isActive === 'false') next.is_active = false;
  else if (isActive === 'true') next.is_active = true;

  const id = sp.get('id');
  if (id && id.trim()) next.id = id.trim();

  for (const key of TEXT_FILTER_KEYS) {
    const val = sp.get(key);
    if (val && val.trim()) next[key] = val;
  }
  for (const key of DATE_FILTER_KEYS) {
    const val = sp.get(key);
    if (val && DATE_ONLY_RE.test(val.trim())) next[key] = val.trim();
  }

  return next;
}

function serializeTenantFilterToSearchParams(params: TenantFilter): URLSearchParams {
  const out = new URLSearchParams();
  if (params.page && params.page !== INITIAL_PARAMS.page) out.set('page', String(params.page));
  if (params.size && params.size !== INITIAL_PARAMS.size) out.set('size', String(params.size));
  if (params.ordering && params.ordering !== INITIAL_PARAMS.ordering) out.set('ordering', params.ordering);
  if (params.search) out.set('search', params.search);
  if (params.is_active === false) out.set('is_active', 'false');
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

export default function TenantPage() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const params = useMemo(() => parseTenantFilterFromSearchParams(searchParams), [searchParams]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [detailTarget, setDetailTarget] = useState<{ id: string; isActive: boolean } | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ type: 'delete' | 'restore'; tenant: Tenant } | null>(null);
  const [selectionResetTick, setSelectionResetTick] = useState(0);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const listQuery = tenantQueries.useList(params);
  const detailQuery = tenantQueries.useDetail(
    detailTarget?.id ?? null,
    detailTarget?.isActive ?? true,
  );
  const createMutation = tenantQueries.useCreate();
  const updateMutation = tenantQueries.useUpdate();
  const deleteMutation = tenantQueries.useDelete();
  const restoreMutation = tenantQueries.useRestore();

  const handleParamsChange = useCallback(
    (patch: Partial<TenantFilter>) => {
      const next = { ...params, ...patch };
      setSearchParams(serializeTenantFilterToSearchParams(next), { replace: true });
    },
    [params, setSearchParams],
  );

  const handleClearFilters = useCallback(() => {
    const next: TenantFilter = {
      ...INITIAL_PARAMS,
      page: 1,
      size: params.size,
      ordering: params.ordering,
    };
    setSearchParams(serializeTenantFilterToSearchParams(next), { replace: true });
  }, [params.ordering, params.size, setSearchParams]);

  const extractError = (err: unknown) =>
    err instanceof ApiRequestError || err instanceof Error ? err.message : t('error.generic');

  const savingRef = useRef(false);

  const handleSubmitForm = async (payload: Partial<Tenant>) => {
    if (savingRef.current) return;
    savingRef.current = true;
    setFormError(null);
    try {
      if (editingTenant?.id) {
        await updateMutation.mutateAsync({ id: editingTenant.id, payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      setFormOpen(false);
      setEditingTenant(null);
    } catch (err) {
      setFormError(extractError(err));
    } finally {
      savingRef.current = false;
    }
  };

  const handleDelete = (tenant: Tenant) => {
    if (!tenant.id) return;
    setConfirmAction({ type: 'delete', tenant });
  };

  const handleRestore = (tenant: Tenant) => {
    if (!tenant.id) return;
    setConfirmAction({ type: 'restore', tenant });
  };

  const executeConfirm = async () => {
    if (!confirmAction?.tenant.id) return;
    const action = confirmAction;
    setConfirmAction(null);
    setBannerError(null);
    try {
      if (action.type === 'delete') {
        await deleteMutation.mutateAsync(action.tenant.id!);
      } else {
        await restoreMutation.mutateAsync(action.tenant.id!);
      }
      setSelectionResetTick((n) => n + 1);
      if (detailTarget?.id === action.tenant.id) setDetailTarget(null);
    } catch (err) {
      setBannerError(extractError(err));
    }
  };

  const handleExport = async (payload: ExportPayload, selectedIds: string[]) => {
    setBannerError(null);
    setIsExporting(true);
    try {
      const exportParams: TenantFilter =
        selectedIds.length > 0 ? { ...params, id: selectedIds.join(',') } : params;
      await tenantService.exportTenants(
        exportParams,
        payload,
        t('tenant.exportEmpty'),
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
    <CrudPage title={t('nav.tenants')}>
      {pageError && (
        <div className="p-3 pb-0">
          <Alert variant="danger">{pageError}</Alert>
        </div>
      )}

      <TenantList
        data={listQuery.data}
        isLoading={listQuery.isLoading || listQuery.isFetching}
        isExporting={isExporting}
        params={params}
        selectionResetTick={selectionResetTick}
        onParamsChange={handleParamsChange}
        onClearFilters={handleClearFilters}
        onRefresh={() => {
          setBannerError(null);
          listQuery.refetch();
        }}
        onCreate={() => {
          setEditingTenant(null);
          setFormError(null);
          setFormOpen(true);
        }}
        onExport={handleExport}
        onDetail={(row) => {
          if (row.id) setDetailTarget({ id: row.id, isActive: row.is_active ?? true });
        }}
        onEdit={(row) => {
          setEditingTenant(row);
          setFormError(null);
          setFormOpen(true);
        }}
        onDelete={handleDelete}
        onRestore={handleRestore}
      />

      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTenant(null);
          setFormError(null);
        }}
        title={editingTenant ? t('tenant.editTitle') : t('tenant.new')}
      >
        <TenantForm
          key={editingTenant?.id ?? 'new'}
          initial={editingTenant}
          submitting={createMutation.isPending || updateMutation.isPending}
          serverError={formError}
          onSubmit={handleSubmitForm}
          onCancel={() => {
            setFormOpen(false);
            setEditingTenant(null);
            setFormError(null);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={t('tenant.detailTitle')}
      >
        {detailQuery.isLoading ? (
          <Loading label={t('common.loading')} />
        ) : detailQuery.error ? (
          <Alert variant="danger">{extractError(detailQuery.error)}</Alert>
        ) : detailQuery.data ? (
          <TenantDetail
            tenant={detailQuery.data}
            busy={deleteMutation.isPending || restoreMutation.isPending}
            onEdit={() => {
              const current = detailQuery.data;
              setDetailTarget(null);
              if (current) {
                setEditingTenant(current);
                setFormError(null);
                setFormOpen(true);
              }
            }}
            onDelete={() => {
              const current = detailQuery.data;
              if (current) handleDelete(current);
            }}
            onRestore={() => {
              const current = detailQuery.data;
              if (current) handleRestore(current);
            }}
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={t('common.confirmTitle')}
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-foreground">
            {confirmAction?.type === 'delete'
              ? t('common.confirmDelete')
              : t('common.confirmRestore')}
          </p>
          <div className="flex items-center justify-end gap-2">
            <Button variant="secondary" size="sm" onClick={() => setConfirmAction(null)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant={confirmAction?.type === 'delete' ? 'danger' : 'primary'}
              size="sm"
              onClick={executeConfirm}
              disabled={deleteMutation.isPending || restoreMutation.isPending}
            >
              {t('common.confirm')}
            </Button>
          </div>
        </div>
      </Modal>
    </CrudPage>
  );
}
