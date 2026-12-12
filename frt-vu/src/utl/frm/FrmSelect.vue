<script setup lang="ts">
import { type CSSProperties, computed, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import UiIcon from '../uix/UiIcon.vue';

export interface SelectOption {
  value: string;
  label: string;
}

const props = withDefaults(
  defineProps<{
    id?: string;
    options: SelectOption[];
    placeholder?: string;
    disabled?: boolean;
    hasError?: boolean;
    ariaLabel?: string;
    extraClass?: string;
  }>(),
  { id: undefined, placeholder: undefined, disabled: false, hasError: false, ariaLabel: undefined, extraClass: '' },
);

const model = defineModel<string>({ default: '' });
const isOpen = ref(false);
const openUp = ref(false);
const dropdownStyle = ref<CSSProperties>({});
const containerRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);
const dropdownRef = ref<HTMLElement | null>(null);
const fallbackId = useId();
const triggerId = computed(() => props.id ?? fallbackId);
const listboxId = computed(() => `${triggerId.value}-listbox`);
const selectedOption = computed(() => props.options.find((opt) => opt.value === model.value) ?? null);
const displayLabel = computed(() =>
  selectedOption.value ? selectedOption.value.label : props.placeholder ?? 'Seleccionar...',
);

function updatePlacement() {
  if (!triggerRef.value) return;
  const rect = triggerRef.value.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom;
  const spaceAbove = rect.top;
  const up = spaceBelow < 200 && spaceAbove > spaceBelow;
  const maxHeight = Math.max(96, Math.min(192, (up ? spaceAbove : spaceBelow) - 12));
  openUp.value = up;
  dropdownStyle.value = {
    position: 'fixed',
    left: `${rect.left}px`,
    minWidth: `${rect.width}px`,
    width: 'max-content',
    maxHeight: `${maxHeight}px`,
    zIndex: 9999,
    ...(up ? { bottom: `${window.innerHeight - rect.top}px` } : { top: `${rect.bottom}px` }),
  };
}

function onOutside(e: MouseEvent) {
  const target = e.target as Node;
  if (
    isOpen.value &&
    containerRef.value &&
    !containerRef.value.contains(target) &&
    (!dropdownRef.value || !dropdownRef.value.contains(target))
  ) {
    isOpen.value = false;
  }
}

function onKey(e: KeyboardEvent) {
  if (isOpen.value && e.key === 'Escape') {
    isOpen.value = false;
  }
}

function onReposition() {
  if (isOpen.value) updatePlacement();
}

onMounted(() => {
  document.addEventListener('mousedown', onOutside);
  window.addEventListener('keydown', onKey);
  window.addEventListener('resize', onReposition);
  window.addEventListener('scroll', onReposition, true);
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onOutside);
  window.removeEventListener('keydown', onKey);
  window.removeEventListener('resize', onReposition);
  window.removeEventListener('scroll', onReposition, true);
});

function toggleOpen() {
  if (props.disabled) return;
  if (!isOpen.value) updatePlacement();
  isOpen.value = !isOpen.value;
}

function selectValue(value: string) {
  model.value = value;
  isOpen.value = false;
}
</script>

<template>
  <div ref="containerRef" class="relative">
    <button
      :id="triggerId"
      ref="triggerRef"
      type="button"
      role="combobox"
      :aria-expanded="isOpen"
      :aria-controls="listboxId"
      aria-haspopup="listbox"
      :aria-label="ariaLabel"
      :aria-invalid="hasError ? true : undefined"
      :disabled="disabled"
      :class="[
        'flex h-6.25 w-full cursor-pointer items-center justify-between gap-1 rounded border bg-white px-2 text-left text-xs leading-none transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-background',
        isOpen
          ? `border-primary ring-1 ring-primary ${openUp ? 'rounded-t-none' : 'rounded-b-none'}`
          : hasError
            ? 'border-danger'
            : 'border-input hover:border-muted',
        selectedOption ? 'text-foreground' : 'text-muted',
        extraClass,
      ]"
      @click="toggleOpen"
    >
      <span class="truncate">{{ displayLabel }}</span>
      <UiIcon
        :name="isOpen ? 'chevronUp' : 'chevronDown'"
        :size="13"
        :class-name="isOpen ? 'text-primary' : 'text-muted-foreground'"
      />
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        ref="dropdownRef"
        :style="dropdownStyle"
        :class="[
          'table-scroll overflow-y-auto border border-primary bg-popover shadow-lg',
          openUp ? 'rounded-t border-b-0' : 'rounded-b border-t-0',
        ]"
      >
        <ul :id="listboxId" role="listbox" class="py-0.5">
          <li v-if="placeholder !== undefined" role="presentation">
            <button
              type="button"
              role="option"
              :aria-selected="model === ''"
              class="flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs text-muted transition-colors hover:bg-primary/10 hover:text-primary focus:outline-none"
              @click="selectValue('')"
            >
              <span class="truncate">{{ placeholder }}</span>
              <UiIcon v-if="model === ''" name="check" :size="13" class-name="text-primary" />
            </button>
          </li>
          <li v-for="opt in options" :key="opt.value" role="presentation">
            <button
              type="button"
              role="option"
              :aria-selected="opt.value === model"
              :class="[
                'flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors focus:outline-none',
                opt.value === model
                  ? 'font-medium text-primary hover:bg-primary/10'
                  : 'text-foreground hover:bg-primary/10 hover:text-primary',
              ]"
              @click="selectValue(opt.value)"
            >
              <span class="truncate">{{ opt.label }}</span>
              <UiIcon v-if="opt.value === model" name="check" :size="13" class-name="text-primary" />
            </button>
          </li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>
