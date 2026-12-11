<script setup lang="ts">
import { ref } from 'vue';
import UiIcon from '../uix/UiIcon.vue';
import FrmInput from './FrmInput.vue';

defineProps<{
  id?: string;
  placeholder?: string;
  required?: boolean;
  hasError?: boolean;
}>();

const model = defineModel<string>({ default: '' });
const visible = ref(false);
</script>

<template>
  <div class="relative flex items-center">
    <FrmInput
      :id="id"
      v-model="model"
      :type="visible ? 'text' : 'password'"
      :placeholder="placeholder"
      :required="required"
      :has-error="hasError"
      class="pr-8"
    />
    <button
      type="button"
      :aria-label="visible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
      :aria-pressed="visible"
      class="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-2.5 text-muted-foreground hover:text-foreground focus:outline-none"
      @click="visible = !visible"
    >
      <UiIcon :name="visible ? 'eyeOff' : 'eye'" :size="14" />
    </button>
  </div>
</template>
