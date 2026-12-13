<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from '../../../cor/i18n';
import FrmField from '../../../utl/frm/FrmField.vue';
import FrmFormActions from '../../../utl/frm/FrmFormActions.vue';
import FrmInput from '../../../utl/frm/FrmInput.vue';
import FrmSelect from '../../../utl/frm/FrmSelect.vue';
import FrmTextarea from '../../../utl/frm/FrmTextarea.vue';
import UiAlert from '../../../utl/uix/UiAlert.vue';
import { validateTaskFormPayload } from './tsk.form.util';
import { TASK_STATUS, type Task, type TaskStatus } from './tsk.type';

const props = defineProps<{
  initial?: Task | null;
  submitting: boolean;
  serverError: string | null;
}>();

const emit = defineEmits<{
  submit: [payload: Partial<Task>];
  cancel: [];
}>();

const { t } = useI18n();
const title = ref(props.initial?.title ?? '');
const description = ref(props.initial?.description ?? '');
const status = ref<TaskStatus>(props.initial?.status ?? TASK_STATUS.YELLOW);
const titleError = ref<string | undefined>(undefined);
const descError = ref<string | undefined>(undefined);

watch(
  () => props.initial,
  (next) => {
    title.value = next?.title ?? '';
    description.value = next?.description ?? '';
    status.value = next?.status ?? TASK_STATUS.YELLOW;
    titleError.value = undefined;
    descError.value = undefined;
  },
);

const statusOptions = computed(() => [
  { value: TASK_STATUS.RED, label: t('task.status.red') },
  { value: TASK_STATUS.YELLOW, label: t('task.status.yellow') },
  { value: TASK_STATUS.GREEN, label: t('task.status.green') },
]);

function handleSubmit() {
  titleError.value = undefined;
  descError.value = undefined;

  const result = validateTaskFormPayload(
    { title: title.value, description: description.value, status: status.value },
    props.initial,
  );

  if (!result.ok) {
    if (result.field === 'title') {
      titleError.value = t(result.errorKey);
    } else {
      descError.value = t(result.errorKey);
    }
    return;
  }

  emit('submit', result.payload);
}
</script>

<template>
  <form class="space-y-2.5" novalidate @submit.prevent="handleSubmit">
    <UiAlert v-if="serverError" variant="danger">{{ serverError }}</UiAlert>

    <FrmField :label="t('task.field.title')" html-for="task-title" required :error="titleError">
      <FrmInput
        id="task-title"
        v-model="title"
        :maxlength="200"
        required
        :has-error="Boolean(titleError)"
      />
    </FrmField>

    <FrmField
      :label="t('task.field.description')"
      html-for="task-description"
      :error="descError"
      :hint="`${description.length}/2000`"
    >
      <FrmTextarea
        id="task-description"
        v-model="description"
        :maxlength="2000"
        :has-error="Boolean(descError)"
      />
    </FrmField>

    <FrmField :label="t('task.field.status')" html-for="task-status">
      <FrmSelect id="task-status" v-model="status" :options="statusOptions" />
    </FrmField>

    <FrmFormActions
      :cancel-label="t('common.cancel')"
      :submit-label="submitting ? t('common.saving') : t('common.save')"
      :submitting="submitting"
      @cancel="emit('cancel')"
    />
  </form>
</template>
