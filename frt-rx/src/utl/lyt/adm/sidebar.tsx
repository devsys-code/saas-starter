import { NavLink } from 'react-router-dom';
import { useAuthSession } from '../../../cor/auth.ts';
import { ENV } from '../../../cor/env.ts';
import { useI18n } from '../../../cor/i18n-context.ts';
import { Icon } from '../../uix/icon.tsx';

export interface AppSidebarProps {
  open: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useI18n();
  const session = useAuthSession();
  const role = session?.user.role;

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs transition-colors ${
      isActive
        ? 'bg-primary/10 font-semibold text-primary ring-1 ring-primary/20'
        : 'font-medium text-sidebar-foreground/75 hover:bg-accent hover:text-foreground'
    }`;

  return (
    <div className="flex h-full flex-col justify-between px-2.5 py-3">
      <nav aria-label={t('layout.mainNav')} className="space-y-1">
        <NavLink to="/dashboard" onClick={onNavigate} className={linkClass}>
          <Icon name="dashboard" size={14} />
          <span className="truncate">Dashboard</span>
        </NavLink>
        {role === 'tenant' && (
          <NavLink to="/tenant" onClick={onNavigate} className={linkClass}>
            <Icon name="tenant" size={14} />
            <span className="truncate">{t('nav.tenants')}</span>
          </NavLink>
        )}
        <NavLink to="/person" onClick={onNavigate} className={linkClass}>
          <Icon name="user" size={14} />
          <span className="truncate">{t('nav.persons')}</span>
        </NavLink>
        <NavLink to="/task" onClick={onNavigate} className={linkClass}>
          <Icon name="tasks" size={14} />
          <span className="truncate">{t('nav.tasks')}</span>
        </NavLink>
        <NavLink to="/currency" onClick={onNavigate} className={linkClass}>
          <Icon name="layers" size={14} />
          <span className="truncate">Currencies</span>
        </NavLink>
        <NavLink to="/exchange-rate" onClick={onNavigate} className={linkClass}>
          <Icon name="layers" size={14} />
          <span className="truncate">Exchange Rates</span>
        </NavLink>
        <NavLink to="/subscription" onClick={onNavigate} className={linkClass}>
          <Icon name="layers" size={14} />
          <span className="truncate">Subscriptions</span>
        </NavLink>
        <NavLink to="/payment" onClick={onNavigate} className={linkClass}>
          <Icon name="layers" size={14} />
          <span className="truncate">Payments</span>
        </NavLink>
      </nav>

      <div className="border-t border-border/80 pt-3">
        <div className="rounded-lg border border-border/80 bg-secondary/50 px-2.5 py-2">
          <div className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            <p className="text-3xs font-semibold uppercase tracking-wider text-muted-foreground">API</p>
          </div>
          <p className="mt-1 truncate font-mono text-2xs text-foreground/80" title={ENV.apiBaseUrl}>
            {ENV.apiBaseUrl || 'Relative /api'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function AppSidebar({ open, mobileOpen, onCloseMobile }: AppSidebarProps) {
  const { t } = useI18n();

  return (
    <>
      <aside
        className={`hidden shrink-0 overflow-hidden border-r border-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 motion-reduce:transition-none md:block ${
          open ? 'w-48' : 'w-0 border-r-0'
        }`}
      >
        <div className="global-scroll h-full w-48 overflow-y-auto">
          <SidebarContent />
        </div>
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <button
            type="button"
            aria-label={t('layout.closeMenu')}
            className="fixed inset-0 cursor-default bg-black/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="global-scroll relative z-50 h-full w-60 max-w-[80vw] overflow-y-auto border-r border-border bg-sidebar text-sidebar-foreground shadow-xl">
            <SidebarContent onNavigate={onCloseMobile} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
