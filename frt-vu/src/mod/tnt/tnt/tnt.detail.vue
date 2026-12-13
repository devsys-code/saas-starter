<script setup lang="ts">
import { useI18n } from '../../../cor/i18n';
import FrmButton from '../../../utl/frm/FrmButton.vue';
import UiBadge from '../../../utl/uix/UiBadge.vue';
import UiDetailField from '../../../utl/uix/UiDetailField.vue';
import UiMetadataBox from '../../../utl/uix/UiMetadataBox.vue';
import type { Tenant } from './tnt.type';

defineProps<{
  tenant: Tenant;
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
        <UiBadge :variant="(tenant.is_active ?? true) ? 'success' : 'danger'">
          {{ (tenant.is_active ?? true) ? t('common.active') : t('common.inactive') }}
        </UiBadge>
      </div>

      <div class="flex items-center gap-2">
        <template v-if="tenant.is_active ?? true">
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
      <UiDetailField :label="t('tenant.field.name')">
        <span class="text-base font-semibold">{{ tenant.name }}</span>
      </UiDetailField>
      <UiDetailField :label="t('tenant.field.slug')">
        <code class="text-xs">{{ tenant.slug }}</code>
      </UiDetailField>
    </dl>

    <UiMetadataBox>
      <UiDetailField :label="t('tenant.field.id')">
        <code class="text-xs">{{ tenant.id }}</code>
      </UiDetailField>
      <UiDetailField :label="t('tenant.field.createdAt')">{{ formatDate(tenant.created_at) }}</UiDetailField>
      <UiDetailField :label="t('tenant.field.updatedAt')">{{ formatDate(tenant.updated_at) }}</UiDetailField>
      <UiDetailField :label="t('tenant.field.deletedAt')">{{ formatDate(tenant.deleted_at) }}</UiDetailField>
    </UiMetadataBox>
  </div>
</template>
