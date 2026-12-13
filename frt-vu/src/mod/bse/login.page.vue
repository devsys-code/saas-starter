<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ApiRequestError } from '../../cor/http';
import { useI18n } from '../../cor/i18n';
import FrmButton from '../../utl/frm/FrmButton.vue';
import FrmField from '../../utl/frm/FrmField.vue';
import FrmInput from '../../utl/frm/FrmInput.vue';
import UiAlert from '../../utl/uix/UiAlert.vue';
import UiCard from '../../utl/uix/UiCard.vue';
import UiIcon from '../../utl/uix/UiIcon.vue';
import { authService } from './bse.service';

const { t } = useI18n();
const router = useRouter();

const tenantSlug = ref('');
const email = ref('');
const password = ref('');
const error = ref<string | null>(null);
const submitting = ref(false);

async function handleSubmit() {
  if (submitting.value) return;
  if (!email.value.trim() || !password.value) {
    error.value = t('auth.validation.required');
    return;
  }
  submitting.value = true;
  error.value = null;
  try {
    await authService.login({
      email: email.value,
      password: password.value,
      tenant_slug: tenantSlug.value,
    });
    await router.replace('/task');
  } catch (err) {
    error.value = err instanceof ApiRequestError || err instanceof Error ? err.message : t('error.generic');
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-center py-2">
      <div class="flex select-none items-center gap-2">
        <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
          <UiIcon name="layers" :size="16" />
        </span>
        <span class="text-base font-bold tracking-tight text-foreground">CoreOps</span>
      </div>
    </div>

    <UiCard class="p-5">
      <div class="mb-4 space-y-1">
        <h1 class="text-sm font-semibold text-foreground">{{ t('auth.loginTitle') }}</h1>
        <p class="text-xs text-muted-foreground">{{ t('auth.loginSubtitle') }}</p>
      </div>

      <form class="space-y-3" novalidate @submit.prevent="handleSubmit">
        <UiAlert v-if="error" variant="danger">{{ error }}</UiAlert>

        <FrmField :label="t('auth.tenantSlug')" html-for="login-slug">
          <FrmInput id="login-slug" v-model="tenantSlug" placeholder="acme-corp" />
        </FrmField>

        <FrmField :label="t('auth.email')" html-for="login-email" required>
          <FrmInput id="login-email" v-model="email" type="email" placeholder="admin@acme.com" />
        </FrmField>

        <FrmField :label="t('auth.password')" html-for="login-password" required>
          <FrmInput id="login-password" v-model="password" type="password" placeholder="••••••••" />
        </FrmField>

        <div class="pt-1">
          <FrmButton type="submit" variant="primary" size="md" :disabled="submitting" class="w-full">
            {{ submitting ? t('common.loading') : t('auth.loginAction') }}
          </FrmButton>
        </div>
      </form>

      <p class="mt-4 text-center text-xs text-muted-foreground">
        {{ t('auth.noAccount') }}
        <RouterLink to="/register" class="font-medium text-primary hover:underline">
          {{ t('auth.goRegister') }}
        </RouterLink>
      </p>
    </UiCard>
  </div>
</template>
