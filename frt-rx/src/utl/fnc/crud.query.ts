import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getSession, getTenantOverride } from '../../cor/auth.ts';
import type { BaseListParams } from '../../cor/http.ts';
import type { BaseCrudService } from './crud.service.ts';

function sessionScope(): string {
  const session = getSession();
  if (!session) return 'anon';
  const override = getTenantOverride();
  return `${override || session.tenant.id}:${session.user.id}`;
}

export function createCrudQueries<
  TEntity,
  TListParams extends BaseListParams = BaseListParams,
>(scopeKey: string, service: BaseCrudService<TEntity, TListParams>) {
  const keys = {
    all: [scopeKey] as const,
    list: (params: TListParams) => [scopeKey, sessionScope(), 'list', params] as const,
    detail: (id: string, isActive: boolean) => [scopeKey, sessionScope(), 'detail', id, isActive] as const,
  };

  return {
    keys,
    useList: (params: TListParams, enabled = true) =>
      useQuery({
        queryKey: keys.list(params),
        queryFn: ({ signal }) => service.list(params, signal),
        placeholderData: (prev) => prev,
        enabled,
      }),
    useDetail: (id: string | null, isActive: boolean) =>
      useQuery({
        queryKey: keys.detail(id ?? '', isActive),
        queryFn: ({ signal }) => service.detail(id!, isActive, signal),
        enabled: Boolean(id),
      }),
    useCreate: () => {
      const qc = useQueryClient();
      return useMutation({
        mutationFn: (dto: Partial<TEntity>) => service.create(dto),
        onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
      });
    },
    useUpdate: () => {
      const qc = useQueryClient();
      return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: Partial<TEntity> }) =>
          service.update(id, payload),
        onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
      });
    },
    useDelete: () => {
      const qc = useQueryClient();
      return useMutation({
        mutationFn: (id: string) => service.delete(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
      });
    },
    useRestore: () => {
      const qc = useQueryClient();
      return useMutation({
        mutationFn: (id: string) => service.restore(id),
        onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
      });
    },
  };
}
