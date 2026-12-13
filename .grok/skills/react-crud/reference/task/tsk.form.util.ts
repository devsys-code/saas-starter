import type { Task, TaskStatus } from './tsk.type.ts';

export type TaskFormValidationResult =
  | { ok: true; payload: Partial<Task> }
  | { ok: false; field: 'title' | 'description'; errorKey: string };

export function validateTaskFormPayload(
  values: { title: string; description: string; status: TaskStatus },
  initial?: Task | null,
): TaskFormValidationResult {
  const trimmedTitle = values.title.trim();
  if (trimmedTitle.length < 1 || trimmedTitle.length > 200) {
    return { ok: false, field: 'title', errorKey: 'task.validation.titleRequired' };
  }
  if (values.description.length > 2000) {
    return { ok: false, field: 'description', errorKey: 'task.validation.descriptionMax' };
  }

  const normalizedDesc = values.description.trim() === '' ? null : values.description.trim();
  if (initial) {
    const patch: Partial<Task> = {};
    if (trimmedTitle !== initial.title) patch.title = trimmedTitle;
    if (normalizedDesc !== (initial.description ?? null)) patch.description = normalizedDesc;
    if (values.status !== initial.status) patch.status = values.status;
    return { ok: true, payload: patch };
  }

  return {
    ok: true,
    payload: {
      title: trimmedTitle,
      status: values.status,
      ...(normalizedDesc !== null ? { description: normalizedDesc } : {}),
    },
  };
}
