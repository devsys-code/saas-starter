import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PageLayout } from '../utl/lyt/page.tsx';
import { Loading } from '../utl/uix/loading.tsx';
import { RouteGuard } from './guard.tsx';

const DashboardPage = lazy(() => import('../mod/dsh/dsh.page.tsx'));
const TaskPage = lazy(() => import('../mod/tsk/tsk/tsk.page.tsx'));

export function AppRoutes() {
  return (
    <BrowserRouter>
      <PageLayout>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Navigate to="/task" replace />} />
            <Route
              path="/dashboard"
              element={
                <RouteGuard>
                  <DashboardPage />
                </RouteGuard>
              }
            />
            <Route
              path="/task"
              element={
                <RouteGuard>
                  <TaskPage />
                </RouteGuard>
              }
            />
            <Route path="*" element={<Navigate to="/task" replace />} />
          </Routes>
        </Suspense>
      </PageLayout>
    </BrowserRouter>
  );
}
