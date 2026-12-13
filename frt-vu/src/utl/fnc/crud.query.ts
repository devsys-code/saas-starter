import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import { computed, toValue, type MaybeRefOrGetter } from 'vue';
import type { BaseListParams } from '../../cor/http';
import type { BaseCrudService } from './crud.service';

export function createCrudQueries<
  TEntity,
  TListParams extends BaseListParams = BaseListParams,
>(scopeKey: string, service: BaseCrudService<TEntity, TListParams>) {
  const keys = {
    all: [scopeKey] as const,
    list: (params: TListParams) => [scopeKey, 'list', params] as const,
    detail: (id: string, isActive: boolean) => [scopeKey, 'detail', id, isActive] as const,
  };

  return {
    keys,
    useList: (params: MaybeRefOrGetter<TListParams>, enabled: MaybeRefOrGetter<boolean> = true) =>
      useQuery({
        queryKey: computed(() => keys.list(toValue(params))),
        queryFn: ({ signal }) => service.list(toValue(params), signal),
        placeholderData: (prev) => prev,
        enabled: computed(() => toValue(enabled)),
      }),
    useDetail: (id: MaybeRefOrGetter<string | null>, isActive: MaybeRefOrGetter<boolean>) =>
      useQuery({
        queryKey: computed(() => keys.detail(toValue(id) ?? '', toValue(isActive))),
        queryFn: ({ signal }) => service.detail(toValue(id)!, toValue(isActive), signal),
        enabled: computed(() => Boolean(toValue(id))),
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
