import type { LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import {
  AlertCircle,
  Archive,
  ArrowDown,
  ArrowUp,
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
  Globe,
  Info,
  KeyRound,
  Languages,
  Layers,
  LayoutDashboard,
  ListChecks,
  ListTodo,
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
  SlidersHorizontal,
  Sun,
  ToggleLeft,
  ToggleRight,
  Trash2,
  User,
  X,
} from 'lucide-react';

export const ICONS = {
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
  globe: Globe,
  info: Info,
  keyRound: KeyRound,
  languages: Languages,
  layers: Layers,
  dashboard: LayoutDashboard,
  listChecks: ListChecks,
  tasks: ListTodo,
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
  sliders: SlidersHorizontal,
  sun: Sun,
  toggleLeft: ToggleLeft,
  toggleRight: ToggleRight,
  trash: Trash2,
  user: User,
  close: X,
} as const satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof ICONS;

export interface IconProps {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
  spin?: boolean;
}

export function Icon({
  name,
  size = 14,
  strokeWidth = 1.75,
  className = '',
  spin = false,
}: IconProps) {
  const Component = ICONS[name];
  return (
    <Component
      size={size}
      strokeWidth={strokeWidth}
      style={{ width: size, height: size }}
      aria-hidden="true"
      className={`shrink-0 transition-transform duration-150 ${spin ? 'animate-spin' : ''} ${className}`.trim()}
    />
  );
}

export type IconButtonVariant = 'ghost' | 'info' | 'warning' | 'danger' | 'success' | 'primary';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  name: IconName;
  label: string;
  size?: number;
  variant?: IconButtonVariant;
  spin?: boolean;
}

const VARIANT_CLASSES: Record<IconButtonVariant, string> = {
  ghost: 'text-muted-foreground hover:text-foreground hover:bg-accent',
  info: 'text-sky-600 dark:text-sky-400 hover:bg-sky-500/15',
  warning: 'text-amber-600 dark:text-amber-400 hover:bg-amber-500/15',
  danger: 'text-red-600 dark:text-red-400 hover:bg-red-500/15',
  success: 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/15',
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover',
};

export function IconButton({
  name,
  label,
  size = 14,
  variant = 'ghost',
  spin = false,
  className = '',
  type = 'button',
  style,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      title={label}
      aria-label={label}
      style={{ width: size + 8, height: size + 8, ...style }}
      {...props}
      className={`group inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md p-0 transition-colors duration-150 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      <Icon name={name} size={size} spin={spin} className="group-hover:scale-110" />
    </button>
  );
}
