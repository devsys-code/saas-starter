<script setup lang="ts">
import { ref, watch } from 'vue';
import { useI18n } from '../../../cor/i18n';
import FrmField from '../../../utl/frm/FrmField.vue';
import FrmFormActions from '../../../utl/frm/FrmFormActions.vue';
import FrmInput from '../../../utl/frm/FrmInput.vue';
import UiAlert from '../../../utl/uix/UiAlert.vue';
import { validateTenantFormPayload } from './tnt.form.util';
import type { Tenant } from './tnt.type';

const props = defineProps<{
  initial?: Tenant | null;
  submitting: boolean;
  serverError: string | null;
}>();

const emit = defineEmits<{
  submit: [payload: Partial<Tenant>];
  cancel: [];
}>();

const { t } = useI18n();
const name = ref(props.initial?.name ?? '');
const slug = ref(props.initial?.slug ?? '');
const nameError = ref<string | undefined>(undefined);
const slugError = ref<string | undefined>(undefined);

watch(
  () => props.initial,
  (next) => {
    name.value = next?.name ?? '';
    slug.value = next?.slug ?? '';
    nameError.value = undefined;
    slugError.value = undefined;
  },
);

function handleSubmit() {
  if (props.submitting) return;
  nameError.value = undefined;
  slugError.value = undefined;

  const result = validateTenantFormPayload({ name: name.value, slug: slug.value }, props.initial);
  if (!result.ok) {
    if (result.field === 'name') nameError.value = t(result.errorKey);
    else slugError.value = t(result.errorKey);
    return;
  }

  emit('submit', result.payload);
}
</script>

<template>
  <form class="space-y-2.5" novalidate @submit.prevent="handleSubmit">
    <UiAlert v-if="serverError" variant="danger">{{ serverError }}</UiAlert>

    <FrmField :label="t('tenant.field.name')" html-for="tenant-name" required :error="nameError">
      <FrmInput
        id="tenant-name"
        v-model="name"
        :maxlength="120"
        required
        :has-error="Boolean(nameError)"
      />
    </FrmField>

    <FrmField :label="t('tenant.field.slug')" html-for="tenant-slug" required :error="slugError">
      <FrmInput
        id="tenant-slug"
        v-model="slug"
        :maxlength="80"
        required
        :has-error="Boolean(slugError)"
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
