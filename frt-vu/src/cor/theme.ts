import { computed, ref, watchEffect } from 'vue';

export type ThemeMode = 'light' | 'dark';
const STORAGE_KEY = 'app_theme';

function readInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // ignore
  }
  return 'light';
}

const currentTheme = ref<ThemeMode>(readInitialTheme());

watchEffect(() => {
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', currentTheme.value === 'dark');
  }
  try {
    localStorage.setItem(STORAGE_KEY, currentTheme.value);
  } catch {
    // ignore
  }
});

export function useTheme() {
  const theme = computed(() => currentTheme.value);
  const toggleTheme = () => {
    currentTheme.value = currentTheme.value === 'dark' ? 'light' : 'dark';
  };
  return { theme, toggleTheme };
}
