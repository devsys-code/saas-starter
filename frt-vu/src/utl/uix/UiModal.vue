<script setup lang="ts">
import { onBeforeUnmount, onMounted, useId } from 'vue';
import { useI18n } from '../../cor/i18n';
import UiIconButton from './UiIconButton.vue';

const { t } = useI18n();

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    subtitle?: string;
    maxWidthClass?: string;
  }>(),
  { maxWidthClass: 'max-w-lg', subtitle: undefined },
);

const emit = defineEmits<{ close: [] }>();
const titleId = useId();

function onKeydown(e: KeyboardEvent) {
  if (props.open && e.key === 'Escape') emit('close');
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
</script>

<template>
  <div
    v-if="open"
    class="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-2 backdrop-blur-[1px] sm:p-4"
    @click.self="emit('close')"
  >
    <div
      role="dialog"
      aria-modal="true"
      :aria-labelledby="titleId"
      :class="[
        'flex max-h-[90dvh] w-[calc(100%-1rem)] flex-col overflow-hidden rounded-lg border border-border bg-surface text-foreground shadow-2xl sm:w-[calc(100%-2rem)]',
        maxWidthClass,
      ]"
    >
      <div class="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-secondary px-3 py-1">
        <div class="min-w-0">
          <h2 :id="titleId" class="truncate text-xs font-semibold leading-tight text-foreground">
            {{ title }}
          </h2>
          <p v-if="subtitle" class="truncate text-2xs leading-tight text-muted-foreground">
            {{ subtitle }}
          </p>
        </div>
        <UiIconButton name="close" :label="t('common.close')" :size="13" @click="emit('close')" />
      </div>
      <div class="global-scroll min-h-0 flex-1 overflow-y-auto px-3 py-2">
        <slot />
      </div>
    </div>
  </div>
</template>
