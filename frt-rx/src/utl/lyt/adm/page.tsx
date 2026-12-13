import { type ReactNode, useState } from 'react';
import { AppHeader } from './header.tsx';
import { AppMain } from './main.tsx';
import { AppSidebar } from './sidebar.tsx';

export function PageLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    try {
      return localStorage.getItem('crud_sidebar') !== 'false';
    } catch {
      return true;
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    <div className="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
      <AppHeader sidebarOpen={sidebarOpen} onToggleSidebar={toggleSidebar} />
      <div className="relative flex min-h-0 flex-1">
        <AppSidebar
          open={sidebarOpen}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
        <AppMain>{children}</AppMain>
      </div>
    </div>
  );
}
