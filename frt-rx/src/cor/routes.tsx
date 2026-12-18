import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PageLayout } from '../utl/lyt/adm/page.tsx';
import { BsePageLayout } from '../utl/lyt/bse/page.tsx';
import { Loading } from '../utl/uix/loading.tsx';
import { AuthGuard, GuestGuard } from './guard.tsx';

const LoginPage = lazy(() => import('../mod/bse/login.page.tsx'));
const RegisterPage = lazy(() => import('../mod/bse/register.page.tsx'));
const DashboardPage = lazy(() => import('../mod/dsh/dsh.page.tsx'));
const TenantPage = lazy(() => import('../mod/tnt/tnt/tnt.page.tsx'));
const UserPage = lazy(() => import('../mod/usr/usr/usr.page.tsx'));
const PersonPage = lazy(() => import('../mod/usr/per/per.page.tsx'));
const TaskPage = lazy(() => import('../mod/tsk/tsk/tsk.page.tsx'));
const CurrencyPage = lazy(() => import('../mod/fin/cur/cur.page.tsx'));
const ExchangeRatePage = lazy(() => import('../mod/fin/rat/rat.page.tsx'));
const SubscriptionPage = lazy(() => import('../mod/sub/sub/sub.page.tsx'));
const PaymentPage = lazy(() => import('../mod/sub/pay/pay.page.tsx'));

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route
            path="/login"
            element={
              <GuestGuard>
                <BsePageLayout>
                  <LoginPage />
                </BsePageLayout>
              </GuestGuard>
            }
          />
          <Route
            path="/register"
            element={
              <GuestGuard>
                <BsePageLayout>
                  <RegisterPage />
                </BsePageLayout>
              </GuestGuard>
            }
          />
          <Route
            path="/dashboard"
            element={
              <AuthGuard>
                <PageLayout>
                  <DashboardPage />
                </PageLayout>
              </AuthGuard>
            }
          />
          <Route
            path="/tenant"
            element={
              <AuthGuard>
                <PageLayout>
                  <TenantPage />
                </PageLayout>
              </AuthGuard>
            }
          />
          <Route
            path="/user"
            element={
              <AuthGuard>
                <PageLayout>
                  <UserPage />
                </PageLayout>
              </AuthGuard>
            }
          />
          <Route
            path="/person"
            element={
              <AuthGuard>
                <PageLayout>
                  <PersonPage />
                </PageLayout>
              </AuthGuard>
            }
          />
          <Route
            path="/task"
            element={
              <AuthGuard>
                <PageLayout>
                  <TaskPage />
                </PageLayout>
              </AuthGuard>
            }
          />
          <Route
            path="/currency"
            element={
              <AuthGuard>
                <PageLayout>
                  <CurrencyPage />
                </PageLayout>
              </AuthGuard>
            }
          />
          <Route
            path="/exchange-rate"
            element={
              <AuthGuard>
                <PageLayout>
                  <ExchangeRatePage />
                </PageLayout>
              </AuthGuard>
            }
          />
          <Route
            path="/subscription"
            element={
              <AuthGuard>
                <PageLayout>
                  <SubscriptionPage />
                </PageLayout>
              </AuthGuard>
            }
          />
          <Route
            path="/payment"
            element={
              <AuthGuard>
                <PageLayout>
                  <PaymentPage />
                </PageLayout>
              </AuthGuard>
            }
          />
          <Route path="/" element={<Navigate to="/task" replace />} />
          <Route path="*" element={<Navigate to="/task" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
