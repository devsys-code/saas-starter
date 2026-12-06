import { Injectable } from '@angular/core';
import { CrudApi } from '../../../shr/api/crud-api';
import type { Task, TaskWrite } from './tsk.type';

@Injectable({ providedIn: 'root' })
export class TaskService extends CrudApi<Task, TaskWrite, Partial<TaskWrite>> {
  constructor() {
    super('task');
  }
}
