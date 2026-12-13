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

const tenantName = ref('');
const tenantSlug = ref('');
const firstName = ref('');
const lastName = ref('');
const email = ref('');
const password = ref('');
const error = ref<string | null>(null);
const submitting = ref(false);

async function handleSubmit() {
  if (submitting.value) return;
  if (
    !tenantName.value.trim() ||
    !tenantSlug.value.trim() ||
    !firstName.value.trim() ||
    !lastName.value.trim() ||
    !email.value.trim() ||
    password.value.length < 6
  ) {
    error.value = t('auth.validation.registerRequired');
    return;
  }
  submitting.value = true;
  error.value = null;
  try {
    await authService.registerTenant({
      tenant_name: tenantName.value,
      tenant_slug: tenantSlug.value,
      first_name: firstName.value,
      last_name: lastName.value,
      email: email.value,
      password: password.value,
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
        <h1 class="text-sm font-semibold text-foreground">{{ t('auth.registerTitle') }}</h1>
        <p class="text-xs text-muted-foreground">{{ t('auth.registerSubtitle') }}</p>
      </div>

      <form class="space-y-2.5" novalidate @submit.prevent="handleSubmit">
        <UiAlert v-if="error" variant="danger">{{ error }}</UiAlert>

        <div class="grid grid-cols-2 gap-2">
          <FrmField :label="t('auth.tenantName')" html-for="reg-tname" required>
            <FrmInput id="reg-tname" v-model="tenantName" placeholder="Acme Corp" />
          </FrmField>
          <FrmField :label="t('auth.tenantSlug')" html-for="reg-tslug" required>
            <FrmInput id="reg-tslug" v-model="tenantSlug" placeholder="acme-corp" />
          </FrmField>
        </div>

        <div class="grid grid-cols-2 gap-2">
          <FrmField :label="t('auth.firstName')" html-for="reg-fname" required>
            <FrmInput id="reg-fname" v-model="firstName" placeholder="Ada" />
          </FrmField>
          <FrmField :label="t('auth.lastName')" html-for="reg-lname" required>
            <FrmInput id="reg-lname" v-model="lastName" placeholder="Lovelace" />
          </FrmField>
        </div>

        <FrmField :label="t('auth.email')" html-for="reg-email" required>
          <FrmInput id="reg-email" v-model="email" type="email" placeholder="admin@acme.com" />
        </FrmField>

        <FrmField :label="t('auth.password')" html-for="reg-password" required>
          <FrmInput id="reg-password" v-model="password" type="password" placeholder="••••••••" />
        </FrmField>

        <div class="pt-1">
          <FrmButton type="submit" variant="primary" size="md" :disabled="submitting" class="w-full">
            {{ submitting ? t('common.loading') : t('auth.registerAction') }}
          </FrmButton>
        </div>
      </form>

      <p class="mt-4 text-center text-xs text-muted-foreground">
        {{ t('auth.hasAccount') }}
        <RouterLink to="/login" class="font-medium text-primary hover:underline">
          {{ t('auth.goLogin') }}
        </RouterLink>
      </p>
    </UiCard>
  </div>
</template>
