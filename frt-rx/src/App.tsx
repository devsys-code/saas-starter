import { QueryClientProvider } from '@tanstack/react-query';
import { I18nProvider } from './cor/i18n.tsx';
import { queryClient } from './cor/query.ts';
import { AppRoutes } from './cor/routes.tsx';
import { ThemeProvider } from './cor/theme.tsx';

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <AppRoutes />
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
