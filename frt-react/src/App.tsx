import { BrowserRouter, useRoutes } from 'react-router';
import { I18nProvider } from './cor/i18n/i18n.context.tsx';
import { adminRoutes } from './cor/rtr/admin.tsx';
import { baseRoutes } from './cor/rtr/base.tsx';
import { AuthProvider } from './mod/uth/uth.context.tsx';

export const AppRoutes = () => {
  return useRoutes([...baseRoutes, ...adminRoutes]);
};

const App = () => {
  return (
    <I18nProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </I18nProvider>
  );
};

export default App;
