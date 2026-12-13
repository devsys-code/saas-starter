import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { firstValueFrom, fromEvent, lastValueFrom, take, takeUntil } from 'rxjs';
import { buildApiPath, ENV } from '../../cor/env';
import {
  exportRows,
  MAX_EXPORT_ROWS,
  type ExportColumn,
  type ExportPayload,
  type XmlExportOptions,
} from '../../cor/export';
import type { BaseListParams, PaginatedResponse } from '../../cor/http-types';
import { normalizeCrudParams } from './crud-params';

export { normalizeCrudParams };

export abstract class BaseCrudService<
  TEntity,
  TListParams extends BaseListParams = BaseListParams,
> {
  protected readonly http = inject(HttpClient);
  protected abstract readonly resource: string;

  protected url(path: string): string {
    return `${ENV.apiBaseUrl}${buildApiPath(path)}`;
  }

  list = (params: TListParams, signal?: AbortSignal): Promise<PaginatedResponse<TEntity>> => {
    const obs$ = this.http.get<PaginatedResponse<TEntity>>(this.url(this.resource), {
      params: normalizeCrudParams(params),
    });
    if (!signal) {
      return lastValueFrom(obs$);
    }
    if (signal.aborted) {
      return Promise.reject(new DOMException('Aborted', 'AbortError'));
    }
    return firstValueFrom(
      obs$.pipe(takeUntil(fromEvent(signal, 'abort').pipe(take(1)))),
    ).catch((err) => {
      if (signal.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      throw err;
    });
  };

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
    limitMessage?: (max: number, total: number) => string,
  ): Promise<void> => {
    const probe = await this.list({ ...params, page: 1, size: 1 } as TListParams);
    const total = probe.count ?? probe.results.length;
    if (total === 0) {
      throw new Error(emptyMessage);
    }
    if (total > MAX_EXPORT_ROWS) {
      throw new Error(
        limitMessage
          ? limitMessage(MAX_EXPORT_ROWS, total)
          : `Export exceeds maximum of ${MAX_EXPORT_ROWS} rows (${total}).`,
      );
    }
    const page = await this.list({ ...params, page: 1, size: 0 } as TListParams);
    if (page.results.length === 0) {
      throw new Error(emptyMessage);
    }
    await exportRows(page.results, columns, payload, xmlOptions, filePrefix);
  };
}
