import type { Routes } from '@angular/router';
import { provideTanStackQuery, QueryClient } from '@tanstack/angular-query-experimental';
import { ApiRequestError } from '../../../cor/http-types';

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (error instanceof ApiRequestError && error.status >= 400 && error.status < 500) {
            return false;
          }
          return failureCount < 1;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export const TSK_ROUTES: Routes = [
  {
    path: '',
    providers: [provideTanStackQuery(createQueryClient())],
    loadComponent: () => import('./tsk-page/tsk-page').then((m) => m.TskPage),
  },
];
