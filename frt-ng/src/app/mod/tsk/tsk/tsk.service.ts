import { Injectable } from '@angular/core';
import type { ExportColumn, ExportPayload } from '../../../cor/export';
import { BaseCrudService } from '../../../utl/fnc/crud.service';
import type { Task, TaskFilter } from './tsk.type';

export const TASK_QUERY_KEYS = {
  all: ['tasks'] as const,
  list: (params: TaskFilter) => ['tasks', 'list', params] as const,
  detail: (id: string, isActive: boolean) => ['tasks', 'detail', id, isActive] as const,
};

const TASK_EXPORT_COLUMNS: ExportColumn<Task>[] = [
  { key: 'id', header: 'id' },
  { key: 'title', header: 'title' },
  { key: 'description', header: 'description' },
  { key: 'price', header: 'price' },
  { key: 'status', header: 'status' },
  { key: 'due_date', header: 'due_date' },
  { key: 'is_active', header: 'is_active' },
  { key: 'created_at', header: 'created_at' },
  { key: 'updated_at', header: 'updated_at' },
  { key: 'deleted_at', header: 'deleted_at' },
];

@Injectable({ providedIn: 'root' })
export class TskService extends BaseCrudService<Task, TaskFilter> {
  protected readonly resource = '/task';

  listTask = (params: TaskFilter, signal?: AbortSignal) => this.list(params, signal);

  detailTask = (id: string, isActive = true) => this.detail(id, isActive);

  createTask = (dto: Partial<Task>) => this.create(dto);

  updateTask = (id: string, dto: Partial<Task>) => this.update(id, dto);

  deleteTask = (id: string) => this.delete(id);

  restoreTask = (id: string) => this.restore(id);

  exportTasks = (
    params: TaskFilter,
    payload: ExportPayload,
    emptyMessage: string,
    limitMessage?: (max: number, total: number) => string,
  ) =>
    this.exportAll(
      params,
      payload,
      TASK_EXPORT_COLUMNS,
      { rootNodeName: 'tasks', itemNodeName: 'task' },
      'tasks',
      emptyMessage,
      limitMessage,
    );
}
