import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { lastValueFrom } from 'rxjs';
import { buildApiPath, ENV } from '../../cor/env';
import {
  exportRows,
  type ExportColumn,
  type ExportPayload,
  type XmlExportOptions,
} from '../../cor/export';
import {
  cleanQueryParams,
  type BaseListParams,
  type PaginatedResponse,
} from '../../cor/http-types';

export function normalizeCrudParams<TParams extends BaseListParams>(
  params: TParams,
): Record<string, string> {
  const query = { ...params } as Record<string, unknown>;
  if ((query['deleted_at'] || query['deleted_at__gte'] || query['deleted_at__lte']) && (query['is_active'] === '' || query['is_active'] === undefined)) {
    query['is_active'] = false;
  }
  return cleanQueryParams(query);
}

export abstract class BaseCrudService<
  TEntity,
  TListParams extends BaseListParams = BaseListParams,
> {
  protected readonly http = inject(HttpClient);
  protected abstract readonly resource: string;

  protected url(path: string): string {
    return `${ENV.apiBaseUrl}${buildApiPath(path)}`;
  }

  list = (params: TListParams): Promise<PaginatedResponse<TEntity>> =>
    lastValueFrom(
      this.http.get<PaginatedResponse<TEntity>>(this.url(this.resource), {
        params: normalizeCrudParams(params),
      }),
    );

  detail = (id: string, isActive = true): Promise<TEntity> =>
    lastValueFrom(
      this.http.get<TEntity>(this.url(`${this.resource}/${id}`), {
        params: { is_active: String(isActive) },
      }),
    );

  create = (dto: Partial<TEntity>): Promise<TEntity> =>
    lastValueFrom(this.http.post<TEntity>(this.url(`${this.resource}/create`), dto));

  update = (id: string, dto: Partial<TEntity>): Promise<TEntity> =>
    lastValueFrom(this.http.patch<TEntity>(this.url(`${this.resource}/${id}/update`), dto));

  delete = (id: string): Promise<TEntity> =>
    lastValueFrom(this.http.patch<TEntity>(this.url(`${this.resource}/${id}/delete`), {}));

  restore = (id: string): Promise<TEntity> =>
    lastValueFrom(this.http.patch<TEntity>(this.url(`${this.resource}/${id}/restore`), {}));

  exportAll = async (
    params: TListParams,
    payload: ExportPayload,
    columns: ExportColumn<TEntity>[],
    xmlOptions: XmlExportOptions,
    filePrefix: string,
    emptyMessage: string,
  ): Promise<void> => {
    const page = await this.list({ ...params, page: 1, size: 0 } as TListParams);
    if (page.results.length === 0) {
      throw new Error(emptyMessage);
    }
    await exportRows(page.results, columns, payload, xmlOptions, filePrefix);
  };
}
