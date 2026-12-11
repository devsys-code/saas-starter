import { useState, type FormEvent } from 'react';
import { useI18n } from '../../../cor/i18n.tsx';
import { Field } from '../../../utl/frm/field.tsx';
import { FormActions } from '../../../utl/frm/form-actions.tsx';
import { Input } from '../../../utl/frm/input.tsx';
import { Select } from '../../../utl/frm/select.tsx';
import { Textarea } from '../../../utl/frm/textarea.tsx';
import { Alert } from '../../../utl/uix/alert.tsx';
import { TASK_STATUS, type Task, type TaskStatus } from './tsk.type.ts';

export interface TaskFormProps {
  initial?: Task | null;
  submitting: boolean;
  serverError: string | null;
  onSubmit: (payload: Partial<Task>) => void;
  onCancel: () => void;
}

export function TaskForm({
  initial,
  submitting,
  serverError,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const { t } = useI18n();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [status, setStatus] = useState<TaskStatus>(initial?.status ?? TASK_STATUS.YELLOW);
  const [titleError, setTitleError] = useState<string | undefined>(undefined);
  const [descError, setDescError] = useState<string | undefined>(undefined);

  const statusOptions = [
    { value: TASK_STATUS.RED, label: t('task.status.red') },
    { value: TASK_STATUS.YELLOW, label: t('task.status.yellow') },
    { value: TASK_STATUS.GREEN, label: t('task.status.green') },
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 1 || trimmedTitle.length > 200) {
      setTitleError(t('task.validation.titleRequired'));
      return;
    }
    setTitleError(undefined);

    if (description.length > 2000) {
      setDescError(t('task.validation.descriptionMax'));
      return;
    }
    setDescError(undefined);

    const normalizedDesc = description.trim() === '' ? null : description.trim();

    if (initial) {
      const patch: Partial<Task> = {};
      if (trimmedTitle !== initial.title) patch.title = trimmedTitle;
      if (normalizedDesc !== (initial.description ?? null)) patch.description = normalizedDesc;
      if (status !== initial.status) patch.status = status;
      onSubmit(patch);
      return;
    }

    onSubmit({
      title: trimmedTitle,
      status,
      ...(normalizedDesc !== null ? { description: normalizedDesc } : {}),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
      {serverError && <Alert variant="danger">{serverError}</Alert>}

      <Field label={t('task.field.title')} htmlFor="task-title" required error={titleError}>
        <Input
          id="task-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          hasError={Boolean(titleError)}
          required
        />
      </Field>

      <Field
        label={t('task.field.description')}
        htmlFor="task-description"
        error={descError}
        hint={`${description.length}/2000`}
      >
        <Textarea
          id="task-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={2000}
          hasError={Boolean(descError)}
        />
      </Field>

      <Field label={t('task.field.status')} htmlFor="task-status">
        <Select
          id="task-status"
          value={status}
          onChange={(e) => setStatus(e.target.value as TaskStatus)}
          options={statusOptions}
        />
      </Field>

      <FormActions
        onCancel={onCancel}
        cancelLabel={t('common.cancel')}
        submitLabel={submitting ? t('common.saving') : t('common.save')}
        submitting={submitting}
      />
    </form>
  );
}
