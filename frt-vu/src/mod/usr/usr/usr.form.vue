<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useI18n } from '../../../cor/i18n';
import FrmField from '../../../utl/frm/FrmField.vue';
import FrmFormActions from '../../../utl/frm/FrmFormActions.vue';
import FrmInput from '../../../utl/frm/FrmInput.vue';
import FrmSelect from '../../../utl/frm/FrmSelect.vue';
import UiAlert from '../../../utl/uix/UiAlert.vue';
import { validateUserFormPayload } from './usr.form.util';
import { USER_ROLE, type User, type UserRole } from './usr.type';

const props = defineProps<{
  initial?: User | null;
  submitting: boolean;
  serverError: string | null;
}>();

const emit = defineEmits<{
  submit: [payload: Partial<User>];
  cancel: [];
}>();

const { t } = useI18n();
const email = ref(props.initial?.email ?? '');
const password = ref('');
const role = ref<UserRole>(props.initial?.role ?? USER_ROLE.MEMBER);
const emailError = ref<string | undefined>(undefined);
const passwordError = ref<string | undefined>(undefined);

watch(
  () => props.initial,
  (next) => {
    email.value = next?.email ?? '';
    password.value = '';
    role.value = next?.role ?? USER_ROLE.MEMBER;
    emailError.value = undefined;
    passwordError.value = undefined;
  },
);

const roleOptions = computed(() => [
  { value: USER_ROLE.TENANT, label: t('user.role.tenant') },
  { value: USER_ROLE.ADMIN, label: t('user.role.admin') },
  { value: USER_ROLE.MEMBER, label: t('user.role.member') },
  { value: USER_ROLE.VIEWER, label: t('user.role.viewer') },
]);

function handleSubmit() {
  if (props.submitting) return;
  emailError.value = undefined;
  passwordError.value = undefined;

  const result = validateUserFormPayload(
    { email: email.value, password: password.value, role: role.value },
    props.initial,
  );
  if (!result.ok) {
    if (result.field === 'email') emailError.value = t(result.errorKey);
    else passwordError.value = t(result.errorKey);
    return;
  }

  emit('submit', result.payload);
}
</script>

<template>
  <form class="space-y-2.5" novalidate @submit.prevent="handleSubmit">
    <UiAlert v-if="serverError" variant="danger">{{ serverError }}</UiAlert>

    <FrmField :label="t('user.field.email')" html-for="user-email" required :error="emailError">
      <FrmInput
        id="user-email"
        v-model="email"
        type="email"
        :maxlength="150"
        required
        :has-error="Boolean(emailError)"
      />
    </FrmField>

    <FrmField
      :label="t('user.field.password')"
      html-for="user-password"
      :required="!initial"
      :error="passwordError"
      :hint="initial ? t('user.passwordOptionalHint') : undefined"
    >
      <FrmInput
        id="user-password"
        v-model="password"
        type="password"
        :maxlength="255"
        :required="!initial"
        :has-error="Boolean(passwordError)"
      />
    </FrmField>

    <FrmField :label="t('user.field.role')" html-for="user-role">
      <FrmSelect id="user-role" v-model="role" :options="roleOptions" />
    </FrmField>

    <FrmFormActions
      :cancel-label="t('common.cancel')"
      :submit-label="submitting ? t('common.saving') : t('common.save')"
      :submitting="submitting"
      @cancel="emit('cancel')"
    />
  </form>
</template>
