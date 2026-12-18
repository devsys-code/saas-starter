<script setup lang="ts">
import { useI18n } from '../../../cor/i18n';
import FrmButton from '../../../utl/frm/FrmButton.vue';
import UiBadge from '../../../utl/uix/UiBadge.vue';
import UiDetailField from '../../../utl/uix/UiDetailField.vue';
import UiMetadataBox from '../../../utl/uix/UiMetadataBox.vue';
import type { Person } from './per.type';

defineProps<{
  person: Person;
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
        <UiBadge :variant="(person.is_active ?? true) ? 'success' : 'danger'">
          {{ (person.is_active ?? true) ? t('common.active') : t('common.inactive') }}
        </UiBadge>
      </div>

      <div class="flex items-center gap-2">
        <template v-if="person.is_active ?? true">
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
      <UiDetailField :label="t('person.field.firstName')">
        <span class="text-base font-semibold">{{ person.first_name }}</span>
      </UiDetailField>
      <UiDetailField :label="t('person.field.lastName')">
        <span class="text-base font-semibold">{{ person.last_name }}</span>
      </UiDetailField>
      <UiDetailField :label="t('user.field.email')">
        <span>{{ person.user_email ?? '—' }}</span>
      </UiDetailField>
      <UiDetailField :label="t('user.field.role')">
        <UiBadge variant="neutral">{{ person.user_role ?? '—' }}</UiBadge>
      </UiDetailField>
      <UiDetailField :label="t('person.field.phone')">
        <span v-if="person.phone">{{ person.phone }}</span>
        <span v-else class="text-muted">—</span>
      </UiDetailField>
    </dl>

    <UiMetadataBox>
      <UiDetailField :label="t('person.field.id')">
        <code class="text-xs">{{ person.id }}</code>
      </UiDetailField>
      <UiDetailField :label="t('person.field.userId')">
        <code class="text-xs">{{ person.user_id ?? '—' }}</code>
      </UiDetailField>
      <UiDetailField :label="t('person.field.createdAt')">{{ formatDate(person.created_at) }}</UiDetailField>
      <UiDetailField :label="t('person.field.updatedAt')">{{ formatDate(person.updated_at) }}</UiDetailField>
      <UiDetailField :label="t('person.field.deletedAt')">{{ formatDate(person.deleted_at) }}</UiDetailField>
    </UiMetadataBox>
  </div>
</template>
