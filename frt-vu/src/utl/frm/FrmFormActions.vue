<script setup lang="ts">
import FrmButton from './FrmButton.vue';

withDefaults(
  defineProps<{
    cancelLabel: string;
    submitLabel: string;
    submitting?: boolean;
  }>(),
  { submitting: false },
);

const emit = defineEmits<{ cancel: [] }>();
</script>

<template>
  <div class="mt-2.5 flex items-center justify-end gap-2 border-t border-border pt-2.5">
    <FrmButton type="submit" variant="primary" :disabled="submitting">
      {{ submitLabel }}
    </FrmButton>
    <FrmButton variant="danger" :disabled="submitting" @click="emit('cancel')">
      {{ cancelLabel }}
    </FrmButton>
  </div>
</template>
