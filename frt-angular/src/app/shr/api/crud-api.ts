import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { PaginatedResult } from '../../cor/ser/models';

/** Base Angular HTTP CRUD client using arrow methods aligned with the backend contract. */
export class CrudApi<T extends { id: string }, TCreate, TUpdate> {
  private readonly http = inject(HttpClient);
  private readonly resource: string;

  constructor(resource: string) {
    this.resource = resource;
  }

  listUrl = (): string => `${environment.apiUrl}/${this.resource}`;

  list = (params: Record<string, string>): Observable<PaginatedResult<T>> =>
    this.http.get<PaginatedResult<T>>(this.listUrl(), { params });

  detail = (id: string, isActive = true): Observable<T> =>
    this.http.get<T>(`${this.listUrl()}/detail/${id}`, {
      params: { is_active: String(isActive) },
    });

  create = (payload: TCreate): Observable<T> =>
    this.http.post<T>(`${this.listUrl()}/create`, payload);

  update = (id: string, payload: TUpdate): Observable<T> =>
    this.http.patch<T>(`${this.listUrl()}/update/${id}`, payload);

  remove = (id: string): Observable<void> =>
    this.http.delete<void>(`${this.listUrl()}/delete/${id}`);

  restore = (id: string): Observable<T> =>
    this.http.patch<T>(`${this.listUrl()}/restore/${id}`, {});
}
