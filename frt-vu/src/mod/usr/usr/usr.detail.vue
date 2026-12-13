<script setup lang="ts">
import { useI18n } from '../../../cor/i18n';
import FrmButton from '../../../utl/frm/FrmButton.vue';
import UiBadge, { type BadgeVariant } from '../../../utl/uix/UiBadge.vue';
import UiDetailField from '../../../utl/uix/UiDetailField.vue';
import UiMetadataBox from '../../../utl/uix/UiMetadataBox.vue';
import type { User, UserRole } from './usr.type';

const ROLE_VARIANT: Record<UserRole, BadgeVariant> = {
  tenant: 'primary',
  admin: 'warning',
  member: 'success',
  viewer: 'neutral',
};

defineProps<{
  user: User;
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
        <UiBadge :variant="ROLE_VARIANT[user.role ?? 'member']">
          {{ t(`user.role.${user.role ?? 'member'}`) }}
        </UiBadge>
        <UiBadge :variant="(user.is_active ?? true) ? 'success' : 'danger'">
          {{ (user.is_active ?? true) ? t('common.active') : t('common.inactive') }}
        </UiBadge>
      </div>

      <div class="flex items-center gap-2">
        <template v-if="user.is_active ?? true">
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
      <UiDetailField :label="t('user.field.email')">
        <span class="text-base font-semibold">{{ user.email }}</span>
      </UiDetailField>
      <UiDetailField :label="t('user.field.role')">
        <span>{{ t(`user.role.${user.role ?? 'member'}`) }}</span>
      </UiDetailField>
    </dl>

    <UiMetadataBox>
      <UiDetailField :label="t('user.field.id')">
        <code class="text-xs">{{ user.id }}</code>
      </UiDetailField>
      <UiDetailField :label="t('user.field.tenantId')">
        <code class="text-xs">{{ user.tenant_id ?? '—' }}</code>
      </UiDetailField>
      <UiDetailField :label="t('user.field.createdAt')">{{ formatDate(user.created_at) }}</UiDetailField>
      <UiDetailField :label="t('user.field.updatedAt')">{{ formatDate(user.updated_at) }}</UiDetailField>
      <UiDetailField :label="t('user.field.deletedAt')">{{ formatDate(user.deleted_at) }}</UiDetailField>
    </UiMetadataBox>
  </div>
</template>
