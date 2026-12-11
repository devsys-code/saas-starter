<script setup lang="ts">
import UiIconButton from '../uix/UiIconButton.vue';

defineProps<{
  isActive: boolean;
  detailLabel: string;
  editLabel: string;
  deleteLabel: string;
  restoreLabel: string;
}>();

const emit = defineEmits<{
  detail: [];
  edit: [];
  delete: [];
  restore: [];
}>();
</script>

<template>
  <div class="inline-flex items-center justify-center gap-0.5 whitespace-nowrap">
    <UiIconButton name="eye" :label="detailLabel" :size="14" variant="info" @click="emit('detail')" />

    <template v-if="isActive">
      <UiIconButton name="edit" :label="editLabel" :size="14" variant="warning" @click="emit('edit')" />
      <UiIconButton name="trash" :label="deleteLabel" :size="14" variant="danger" @click="emit('delete')" />
    </template>

    <UiIconButton v-else name="restore" :label="restoreLabel" :size="14" variant="success" @click="emit('restore')" />
  </div>
</template>
