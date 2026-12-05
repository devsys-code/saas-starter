import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { APP_POLICY, hasAllowedRole } from '../../../cor/ser/auth.ts';
import { CrudModulePage } from '../../../shr/cmp/tbl/crud-page.tsx';
import { useAuth } from '../../uth/uth.context.tsx';
import { TaskDetail } from './tsk.detail.tsx';
import { TaskForm } from './tsk.form.tsx';
import { getTaskColumns } from './tsk.list.tsx';
import { taskService } from './tsk.service.ts';
import type { CreateTaskDto, Task, UpdateTaskDto } from './tsk.type.ts';

export const TaskPage = () => {
  const { t } = useI18n();
  const { user } = useAuth();
  const canWrite = hasAllowedRole(user?.role, APP_POLICY.write);
  const canAdmin = hasAllowedRole(user?.role, APP_POLICY.adminOnly);

  return (
    <CrudModulePage<Task, CreateTaskDto, UpdateTaskDto>
      title={t('tsk.title')}
      entityName={t('tsk.entity')}
      exportFilename="tasks"
      columns={getTaskColumns(t)}
      service={taskService}
      canWrite={canWrite}
      canDelete={canAdmin}
      canRestore={canAdmin}
      getRecordLabel={(row) => row.title}
      renderForm={(props) => <TaskForm {...props} />}
      renderDetail={(row) => <TaskDetail task={row} />}
    />
  );
};
