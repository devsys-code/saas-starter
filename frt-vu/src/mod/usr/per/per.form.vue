<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { authSession } from '../../../cor/auth';
import { useI18n } from '../../../cor/i18n';
import FrmField from '../../../utl/frm/FrmField.vue';
import FrmFormActions from '../../../utl/frm/FrmFormActions.vue';
import FrmInput from '../../../utl/frm/FrmInput.vue';
import FrmSelect from '../../../utl/frm/FrmSelect.vue';
import UiAlert from '../../../utl/uix/UiAlert.vue';
import { userQueries } from '../usr/usr.service';
import { validatePersonFormPayload } from './per.form.util';
import type { Person } from './per.type';

const props = defineProps<{
  initial?: Person | null;
  submitting: boolean;
  serverError: string | null;
}>();

const emit = defineEmits<{
  submit: [payload: Partial<Person>];
  cancel: [];
}>();

const { t } = useI18n();
const canListUsers = computed(
  () =>
    !props.initial &&
    (authSession.value?.user.role === 'tenant' || authSession.value?.user.role === 'admin'),
);
const usersQuery = userQueries.useList({ page: 1, size: 0, is_active: true }, canListUsers);

const userId = ref(props.initial?.user_id ?? '');
const firstName = ref(props.initial?.first_name ?? '');
const lastName = ref(props.initial?.last_name ?? '');
const phone = ref(props.initial?.phone ?? '');
const userError = ref<string | undefined>(undefined);
const firstError = ref<string | undefined>(undefined);
const lastError = ref<string | undefined>(undefined);
const phoneError = ref<string | undefined>(undefined);

watch(
  () => props.initial,
  (next) => {
    userId.value = next?.user_id ?? '';
    firstName.value = next?.first_name ?? '';
    lastName.value = next?.last_name ?? '';
    phone.value = next?.phone ?? '';
    userError.value = undefined;
    firstError.value = undefined;
    lastError.value = undefined;
    phoneError.value = undefined;
  },
);

const userOptions = computed(() => [
  { value: '', label: t('person.selectUserPlaceholder') },
  ...(usersQuery.data.value?.results ?? []).map((u) => ({
    value: u.id ?? '',
    label: u.email ?? u.id ?? '',
  })),
]);

function handleSubmit() {
  if (props.submitting) return;
  userError.value = undefined;
  firstError.value = undefined;
  lastError.value = undefined;
  phoneError.value = undefined;

  const result = validatePersonFormPayload(
    {
      user_id: userId.value,
      first_name: firstName.value,
      last_name: lastName.value,
      phone: phone.value,
    },
    props.initial,
  );
  if (!result.ok) {
    if (result.field === 'user_id') userError.value = t(result.errorKey);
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

    <FrmField v-if="!initial" :label="t('person.field.userId')" html-for="person-user-id" required :error="userError">
      <FrmSelect
        v-if="canListUsers && (usersQuery.data.value?.results?.length ?? 0) > 0"
        id="person-user-id"
        v-model="userId"
        :options="userOptions"
      />
      <FrmInput
        v-else
        id="person-user-id"
        v-model="userId"
        required
        :has-error="Boolean(userError)"
      />
    </FrmField>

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
