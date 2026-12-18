<script setup lang="ts">
import { computed, ref } from 'vue';
import { authSession } from '../../../cor/auth';
import { ApiRequestError } from '../../../cor/http';
import { useI18n } from '../../../cor/i18n';
import FrmButton from '../../../utl/frm/FrmButton.vue';
import FrmField from '../../../utl/frm/FrmField.vue';
import FrmInput from '../../../utl/frm/FrmInput.vue';
import UiAlert from '../../../utl/uix/UiAlert.vue';
import UiBadge from '../../../utl/uix/UiBadge.vue';
import UiCard from '../../../utl/uix/UiCard.vue';
import UiDetailField from '../../../utl/uix/UiDetailField.vue';
import UiLoading from '../../../utl/uix/UiLoading.vue';
import { userQueries } from './usr.service';

const { t } = useI18n();
const userId = computed(() => authSession.value?.user.id ?? '');
const detailQuery = userQueries.useDetail(userId, true);
const updateMut = userQueries.useUpdate();

const password = ref('');
const error = ref<string | null>(null);
const saved = ref(false);

async function handleSubmit() {
  if (!userId.value || updateMut.isPending.value) return;
  error.value = null;
  saved.value = false;
  if (password.value.length < 6) {
    error.value = t('user.validation.passwordMin');
    return;
  }
  try {
    await updateMut.mutateAsync({ id: userId.value, payload: { password: password.value } });
    password.value = '';
    saved.value = true;
  } catch (err) {
    error.value = err instanceof ApiRequestError || err instanceof Error ? err.message : t('error.generic');
  }
}
</script>

<template>
  <UiLoading v-if="detailQuery.isLoading.value" />
  <div v-else class="mx-auto max-w-xl space-y-4">
    <UiCard class="p-5">
      <h1 class="mb-4 text-sm font-semibold text-foreground">{{ t('nav.users') }}</h1>
      <dl class="space-y-3">
        <UiDetailField :label="t('user.field.email')">
          {{ detailQuery.data.value?.email ?? authSession?.user.email ?? '—' }}
        </UiDetailField>
        <UiDetailField :label="t('user.field.role')">
          <UiBadge variant="neutral">{{ detailQuery.data.value?.role ?? authSession?.user.role ?? '—' }}</UiBadge>
        </UiDetailField>
      </dl>
    </UiCard>

    <UiCard class="p-5">
      <form class="space-y-3" novalidate @submit.prevent="handleSubmit">
        <UiAlert v-if="error" variant="danger">{{ error }}</UiAlert>
        <UiAlert v-if="saved" variant="success">{{ t('common.saved') }}</UiAlert>

        <FrmField :label="t('user.field.password')" html-for="self-password" required>
          <FrmInput id="self-password" v-model="password" type="password" placeholder="••••••••" required />
        </FrmField>

        <FrmButton type="submit" variant="primary" size="md" :disabled="updateMut.isPending.value">
          {{ updateMut.isPending.value ? t('common.loading') : t('common.save') }}
        </FrmButton>
      </form>
    </UiCard>
  </div>
</template>
