<script setup lang="ts">
import { useI18n } from '../../../cor/i18n';
import FrmButton from '../../../utl/frm/FrmButton.vue';
import UiBadge from '../../../utl/uix/UiBadge.vue';
import UiDetailField from '../../../utl/uix/UiDetailField.vue';
import UiMetadataBox from '../../../utl/uix/UiMetadataBox.vue';
import UiStatusBadge from '../../../utl/uix/UiStatusBadge.vue';
import type { Task } from './tsk.type';

defineProps<{
  task: Task;
  busy: boolean;
}>();

const emit = defineEmits<{
  edit: [];
  delete: [];
  restore: [];
}>();

const { t, formatDate } = useI18n();
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <UiStatusBadge :status="task.status ?? 'yellow'" :label="t(`task.status.${task.status ?? 'yellow'}`)" />
        <UiBadge :variant="(task.is_active ?? true) ? 'success' : 'danger'">
          {{ (task.is_active ?? true) ? t('common.active') : t('common.inactive') }}
        </UiBadge>
      </div>

      <div class="flex items-center gap-2">
        <template v-if="task.is_active ?? true">
          <FrmButton variant="secondary" size="sm" :disabled="busy" @click="emit('edit')">
            {{ t('common.edit') }}
          </FrmButton>
          <FrmButton variant="danger" size="sm" :disabled="busy" @click="emit('delete')">
            {{ t('common.delete') }}
          </FrmButton>
        </template>
        <FrmButton v-else variant="primary" size="sm" :disabled="busy" @click="emit('restore')">
          {{ t('common.restore') }}
        </FrmButton>
      </div>
    </div>

    <dl class="space-y-4">
      <UiDetailField :label="t('task.field.title')">
        <span class="text-base font-semibold">{{ task.title }}</span>
      </UiDetailField>
      <UiDetailField :label="t('task.field.description')">
        <p v-if="task.description" class="whitespace-pre-wrap">{{ task.description }}</p>
        <span v-else class="text-muted">—</span>
      </UiDetailField>
    </dl>

    <UiMetadataBox>
      <UiDetailField :label="t('task.field.id')">
        <code class="text-xs">{{ task.id }}</code>
      </UiDetailField>
      <UiDetailField :label="t('task.field.createdAt')">{{ formatDate(task.created_at) }}</UiDetailField>
      <UiDetailField :label="t('task.field.updatedAt')">{{ formatDate(task.updated_at) }}</UiDetailField>
      <UiDetailField :label="t('task.field.deletedAt')">{{ formatDate(task.deleted_at) }}</UiDetailField>
    </UiMetadataBox>
  </div>
</template>
