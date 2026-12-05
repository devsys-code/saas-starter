import { useState } from 'react';
import { Outlet } from 'react-router';
import { useAuth } from '../../../../mod/uth/uth.context.tsx';
import { AccountInfoModal, ChangePasswordModal } from './account-modals.tsx';
import { AdminHeader } from './header.tsx';
import { AdminMain } from './main.tsx';
import { AdminSidebar } from './sidebar.tsx';

export const AdminPageLayout = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    try {
      return localStorage.getItem('crud_sidebar') !== 'false';
    } catch {
      return true;
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);

  const toggleSidebar = () => {
    if (window.innerWidth < 768) {
      setMobileMenuOpen((prev) => !prev);
      return;
    }
    const next = !sidebarOpen;
    setSidebarOpen(next);
    try {
      localStorage.setItem('crud_sidebar', String(next));
    } catch {
      // Ignorar
    }
  };

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-background text-foreground">
      <AdminHeader
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleSidebar}
        onOpenAccountInfo={() => setInfoModalOpen(true)}
        onOpenChangePassword={() => setPasswordModalOpen(true)}
      />
      <div className="flex-1 min-h-0 flex relative">
        <AdminSidebar
          open={sidebarOpen}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
        <AdminMain>
          <Outlet />
        </AdminMain>
      </div>

      {user ? (
        <>
          <AccountInfoModal
            open={infoModalOpen}
            user={user}
            onClose={() => setInfoModalOpen(false)}
          />
          <ChangePasswordModal
            open={passwordModalOpen}
            user={user}
            onClose={() => setPasswordModalOpen(false)}
          />
        </>
      ) : null}
    </div>
  );
};
