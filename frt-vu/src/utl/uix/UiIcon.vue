<script setup lang="ts">
import {
  AlertCircle,
  Archive,
  ArrowDown,
  ArrowUp,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
  ChevronUp,
  Download,
  Eye,
  EyeOff,
  File,
  FileCode,
  FileSpreadsheet,
  FileText,
  Filter,
  Info,
  KeyRound,
  Languages,
  Layers,
  LayoutDashboard,
  ListChecks,
  ListTodo,
  LogIn,
  LogOut,
  Maximize,
  Menu,
  Minimize,
  Moon,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Sun,
  ToggleLeft,
  ToggleRight,
  Trash2,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-vue-next';
import { computed } from 'vue';

const ICONS = {
  alert: AlertCircle,
  archive: Archive,
  arrowDown: ArrowDown,
  arrowUp: ArrowUp,
  calendar: Calendar,
  check: Check,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  chevronsLeft: ChevronsLeft,
  chevronsRight: ChevronsRight,
  sort: ChevronsUpDown,
  chevronUp: ChevronUp,
  download: Download,
  eye: Eye,
  eyeOff: EyeOff,
  file: File,
  fileCode: FileCode,
  fileSpreadsheet: FileSpreadsheet,
  fileText: FileText,
  filter: Filter,
  info: Info,
  keyRound: KeyRound,
  languages: Languages,
  layers: Layers,
  dashboard: LayoutDashboard,
  listChecks: ListChecks,
  tasks: ListTodo,
  logIn: LogIn,
  logOut: LogOut,
  maximize: Maximize,
  menu: Menu,
  minimize: Minimize,
  moon: Moon,
  edit: Pencil,
  plus: Plus,
  refresh: RefreshCw,
  restore: RotateCcw,
  search: Search,
  sun: Sun,
  toggleLeft: ToggleLeft,
  toggleRight: ToggleRight,
  trash: Trash2,
  tenant: Building2,
  user: User,
  userPlus: UserPlus,
  users: Users,
  close: X,
} as const;

export type IconName = keyof typeof ICONS;

const props = withDefaults(
  defineProps<{
    name: IconName;
    size?: number;
    strokeWidth?: number;
    className?: string;
    spin?: boolean;
  }>(),
  { size: 14, strokeWidth: 1.75, className: '', spin: false },
);

const IconComp = computed(() => ICONS[props.name]);
</script>

<template>
  <component
    :is="IconComp"
    :size="size"
    :stroke-width="strokeWidth"
    :style="{ width: `${size}px`, height: `${size}px` }"
    aria-hidden="true"
    :class="['shrink-0 transition-transform duration-150', spin ? 'animate-spin' : '', className]"
  />
</template>
