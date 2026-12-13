import { buildApiPath } from '../../cor/env.ts';
import {
  exportRows,
  MAX_EXPORT_ROWS,
  type ExportColumn,
  type ExportPayload,
  type XmlExportOptions,
} from '../../cor/export.ts';
import {
  httpClient,
  type BaseListParams,
  type PaginatedResponse,
} from '../../cor/http.ts';
import { normalizeCrudParams } from './crud-params.ts';

export { normalizeCrudParams };

export class BaseCrudService<
  TEntity,
  TListParams extends BaseListParams = BaseListParams,
> {
  protected readonly resource: string;

  constructor(resource: string) {
    this.resource = resource;
  }

  list = async (params: TListParams, signal?: AbortSignal): Promise<PaginatedResponse<TEntity>> => {
    const { data } = await httpClient.get<PaginatedResponse<TEntity>>(buildApiPath(this.resource), {
      params: normalizeCrudParams(params),
      signal,
    });
    return data;
  };

  detail = async (id: string, isActive = true, signal?: AbortSignal): Promise<TEntity> => {
    const { data } = await httpClient.get<TEntity>(buildApiPath(`${this.resource}/${id}`), {
      params: { is_active: isActive },
      signal,
    });
    return data;
  };

  create = async (dto: Partial<TEntity>): Promise<TEntity> => {
    const { data } = await httpClient.post<TEntity>(buildApiPath(`${this.resource}/create`), dto);
    return data;
  };

  update = async (id: string, dto: Partial<TEntity>): Promise<TEntity> => {
    const { data } = await httpClient.patch<TEntity>(
      buildApiPath(`${this.resource}/${id}/update`),
      dto,
    );
    return data;
  };

  delete = async (id: string): Promise<TEntity> => {
    const { data } = await httpClient.patch<TEntity>(
      buildApiPath(`${this.resource}/${id}/delete`),
      {},
    );
    return data;
  };

  restore = async (id: string): Promise<TEntity> => {
    const { data } = await httpClient.patch<TEntity>(
      buildApiPath(`${this.resource}/${id}/restore`),
      {},
    );
    return data;
  };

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
