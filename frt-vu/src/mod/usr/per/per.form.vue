<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { authSession } from '../../../cor/auth';
import { useI18n } from '../../../cor/i18n';
import FrmField from '../../../utl/frm/FrmField.vue';
import FrmFormActions from '../../../utl/frm/FrmFormActions.vue';
import FrmInput from '../../../utl/frm/FrmInput.vue';
import FrmSelect from '../../../utl/frm/FrmSelect.vue';
import UiAlert from '../../../utl/uix/UiAlert.vue';
import { USER_ROLE, type UserRole } from '../usr/usr.type';
import { validatePersonFormPayload } from './per.form.util';
import type { Person, PersonFormPayload } from './per.type';

const props = defineProps<{
  initial?: Person | null;
  submitting: boolean;
  serverError: string | null;
}>();

const emit = defineEmits<{
  submit: [payload: PersonFormPayload];
  cancel: [];
}>();

const { t } = useI18n();
const canEditUserFields = computed(
  () =>
    !props.initial ||
    authSession.value?.user.role === 'tenant' ||
    authSession.value?.user.role === 'admin',
);

const email = ref(props.initial?.user_email ?? '');
const password = ref('');
const role = ref<UserRole>(props.initial?.user_role ?? USER_ROLE.MEMBER);
const firstName = ref(props.initial?.first_name ?? '');
const lastName = ref(props.initial?.last_name ?? '');
const phone = ref(props.initial?.phone ?? '');
const emailError = ref<string | undefined>(undefined);
const passwordError = ref<string | undefined>(undefined);
const firstError = ref<string | undefined>(undefined);
const lastError = ref<string | undefined>(undefined);
const phoneError = ref<string | undefined>(undefined);

watch(
  () => props.initial,
  (next) => {
    email.value = next?.user_email ?? '';
    password.value = '';
    role.value = next?.user_role ?? USER_ROLE.MEMBER;
    firstName.value = next?.first_name ?? '';
    lastName.value = next?.last_name ?? '';
    phone.value = next?.phone ?? '';
    emailError.value = undefined;
    passwordError.value = undefined;
    firstError.value = undefined;
    lastError.value = undefined;
    phoneError.value = undefined;
  },
);

const roleOptions = computed(() => [
  { value: USER_ROLE.ADMIN, label: 'admin' },
  { value: USER_ROLE.MEMBER, label: 'member' },
  { value: USER_ROLE.VIEWER, label: 'viewer' },
  ...(authSession.value?.user.role === 'tenant' ? [{ value: USER_ROLE.TENANT, label: 'tenant' }] : []),
]);

function handleSubmit() {
  if (props.submitting) return;
  emailError.value = undefined;
  passwordError.value = undefined;
  firstError.value = undefined;
  lastError.value = undefined;
  phoneError.value = undefined;

  const result = validatePersonFormPayload(
    {
      email: email.value,
      password: password.value,
      role: role.value,
      first_name: firstName.value,
      last_name: lastName.value,
      phone: phone.value,
    },
    props.initial,
    canEditUserFields.value,
  );
  if (!result.ok) {
    if (result.field === 'email') emailError.value = t(result.errorKey);
    else if (result.field === 'password') passwordError.value = t(result.errorKey);
    else if (result.field === 'first_name') firstError.value = t(result.errorKey);
    else if (result.field === 'last_name') lastError.value = t(result.errorKey);
    else phoneError.value = t(result.errorKey);
    return;
  }

  emit('submit', result.payload);
}
</script>

<template>
  <form class="space-y-2.5" novalidate @submit.prevent="handleSubmit">
    <UiAlert v-if="serverError" variant="danger">{{ serverError }}</UiAlert>

    <template v-if="canEditUserFields">
      <FrmField :label="t('user.field.email')" html-for="person-email" :required="!initial" :error="emailError">
        <FrmInput
          id="person-email"
          v-model="email"
          type="email"
          :required="!initial"
          :has-error="Boolean(emailError)"
        />
      </FrmField>

      <FrmField :label="t('user.field.role')" html-for="person-role" :required="!initial">
        <FrmSelect id="person-role" v-model="role" :options="roleOptions" />
      </FrmField>

      <FrmField :label="t('user.field.password')" html-for="person-password" :required="!initial" :error="passwordError">
        <FrmInput
          id="person-password"
          v-model="password"
          type="password"
          :placeholder="initial ? '••••••••' : ''"
          :required="!initial"
          :has-error="Boolean(passwordError)"
        />
      </FrmField>
    </template>

    <FrmField :label="t('person.field.firstName')" html-for="person-first-name" required :error="firstError">
      <FrmInput
        id="person-first-name"
        v-model="firstName"
        :maxlength="80"
        required
        :has-error="Boolean(firstError)"
      />
    </FrmField>

    <FrmField :label="t('person.field.lastName')" html-for="person-last-name" required :error="lastError">
      <FrmInput
        id="person-last-name"
        v-model="lastName"
        :maxlength="80"
        required
        :has-error="Boolean(lastError)"
      />
    </FrmField>

    <FrmField :label="t('person.field.phone')" html-for="person-phone" :error="phoneError">
      <FrmInput
        id="person-phone"
        v-model="phone"
        :maxlength="30"
        :has-error="Boolean(phoneError)"
      />
    </FrmField>

    <FrmFormActions
      :cancel-label="t('common.cancel')"
      :submit-label="submitting ? t('common.saving') : t('common.save')"
      :submitting="submitting"
      @cancel="emit('cancel')"
    />
  </form>
</template>
