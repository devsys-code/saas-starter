import { buildApiPath } from '../../cor/env.ts';
import {
  exportRows,
  type ExportColumn,
  type ExportPayload,
  type XmlExportOptions,
} from '../../cor/export.ts';
import {
  cleanQueryParams,
  httpClient,
  type BaseListParams,
  type PaginatedResponse,
} from '../../cor/http.ts';

export function normalizeCrudParams<TParams extends BaseListParams>(
  params: TParams,
): Record<string, string | number | boolean> {
  const query = { ...params } as Record<string, unknown>;
  if ((query.deleted_at || query.deleted_at__gte || query.deleted_at__lte) && (query.is_active === '' || query.is_active === undefined)) {
    query.is_active = false;
  }
  return cleanQueryParams(query);
}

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
  ): Promise<void> => {
    const page = await this.list({ ...params, page: 1, size: 0 } as TListParams);
    if (page.results.length === 0) {
      throw new Error(emptyMessage);
    }
    await exportRows(page.results, columns, payload, xmlOptions, filePrefix);
  };
}
