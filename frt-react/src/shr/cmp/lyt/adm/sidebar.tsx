import {
  ArrowLeftRight,
  Building2,
  CheckSquare,
  Coins,
  CreditCard,
  FileSpreadsheet,
  ShieldCheck,
  UserCircle,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { NavLink } from 'react-router';
import { useI18n } from '../../../../cor/i18n/i18n.context.tsx';
import type { TranslationKey } from '../../../../cor/i18n/translations.ts';
import { APP_POLICY, hasAllowedRole, type UserRole } from '../../../../cor/ser/auth.ts';
import { useAuth } from '../../../../mod/uth/uth.context.tsx';
import { shortUuid } from '../../../utl/format.utl.ts';
import { Icon } from '../../uix/icon.tsx';

interface NavItem {
  to: string;
  labelKey: TranslationKey;
  icon: LucideIcon;
  allowedRoles: readonly UserRole[];
}

interface NavGroup {
  labelKey: TranslationKey;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    labelKey: 'nav.groupPlatform',
    items: [
      { to: '/tenants', labelKey: 'nav.tenants', icon: Building2, allowedRoles: APP_POLICY.tenantOnly },
      {
        to: '/subscriptions',
        labelKey: 'nav.subscriptions',
        icon: FileSpreadsheet,
        allowedRoles: APP_POLICY.tenantOnly,
      },
      { to: '/payments', labelKey: 'nav.payments', icon: CreditCard, allowedRoles: APP_POLICY.tenantOnly },
      { to: '/currencies', labelKey: 'nav.currencies', icon: Coins, allowedRoles: APP_POLICY.read },
      {
        to: '/exchange-rates',
        labelKey: 'nav.exchangeRates',
        icon: ArrowLeftRight,
        allowedRoles: APP_POLICY.read,
      },
    ],
  },
  {
    labelKey: 'nav.groupAdmin',
    items: [
      { to: '/users', labelKey: 'nav.users', icon: ShieldCheck, allowedRoles: APP_POLICY.read },
      { to: '/people', labelKey: 'nav.people', icon: Users, allowedRoles: APP_POLICY.read },
      { to: '/tasks', labelKey: 'nav.tasks', icon: CheckSquare, allowedRoles: APP_POLICY.read },
    ],
  },
  {
    labelKey: 'nav.groupAccount',
    items: [{ to: '/profile', labelKey: 'nav.profile', icon: UserCircle, allowedRoles: APP_POLICY.read }],
  },
];

export interface AdminSidebarProps {
  open: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { user } = useAuth();
  const { t } = useI18n();

  return (
    <div className="flex flex-col h-full justify-between p-2">
      <nav aria-label={t('nav.ariaLabel')} className="space-y-3">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter((item) =>
            hasAllowedRole(user?.role, item.allowedRoles),
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.labelKey} className="space-y-1">
              <p className="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
                {t(group.labelKey)}
              </p>
              <div className="space-y-0.5">
                {visibleItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-primary text-primary-foreground shadow-xs'
                          : 'text-sidebar-foreground/80 hover:text-foreground hover:bg-accent'
                      }`
                    }
                  >
                    <Icon icon={item.icon} size={14} />
                    <span className="truncate">{t(item.labelKey)}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </nav>

      {user ? (
        <div className="pt-3 border-t border-border">
          <div className="rounded-lg bg-secondary/70 border border-border px-2.5 py-2">
            <div className="flex items-center gap-1.5 text-[10px] text-muted">
              <Icon icon={Building2} size={12} />
              <span className="uppercase tracking-wider font-semibold">{t('nav.tenantLabel')}</span>
            </div>
            <p className="mt-1 text-xs font-medium text-foreground truncate">{user.email}</p>
            <p className="text-[11px] text-muted font-mono" title={user.tenant_id}>
              {shortUuid(user.tenant_id)}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export const AdminSidebar = ({ open, mobileOpen, onCloseMobile }: AdminSidebarProps) => {
  const { t } = useI18n();

  return (
    <>
      <aside
        className={`hidden md:block shrink-0 bg-sidebar text-sidebar-foreground border-r border-border transition-all duration-200 overflow-hidden ${
          open ? 'w-48' : 'w-0 border-r-0'
        }`}
      >
        <div className="w-48 h-full overflow-y-auto global-scroll">
          <SidebarContent />
        </div>
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <button
            type="button"
            aria-label={t('header.closeMenu')}
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px] cursor-default"
            onClick={onCloseMobile}
          />
          <aside className="relative w-60 max-w-[80vw] h-full bg-sidebar text-sidebar-foreground border-r border-border shadow-xl z-50 overflow-y-auto global-scroll">
            <SidebarContent onNavigate={onCloseMobile} />
          </aside>
        </div>
      ) : null}
    </>
  );
};
