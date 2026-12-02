/**
 * Lists ALL pages. A new page only needs to be added here.
 */
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { BrowserRouter, Route, Routes } from 'react-router';
import { MainLayout } from '../components/main-layout';
import { PERMISSIONS } from '../constants/permissions';
import { DashboardPage } from '../pages/dashboard-page';
import { ForbiddenPage } from '../pages/forbidden-page';
import { LoginPage } from '../pages/login-page';
import { NotFoundPage } from '../pages/not-found-page';
import { RegisterPage } from '../pages/register-page';
import { UsersPage } from '../pages/users-page';
import { restoreSession } from '../store/slices/auth-slice';
import { GuestRoute, ProtectedRoute } from './protected-route';

export function AppRouter() {
  const dispatch = useDispatch();

  // Check the login session once, when the app first opens
  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Only for users who are NOT logged in */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Must be logged in */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DashboardPage />} />

            {/* Must be logged in + have the "users.read" permission */}
            <Route element={<ProtectedRoute requiredPermissions={[PERMISSIONS.USERS_READ]} />}>
              <Route path="/users" element={<UsersPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="/forbidden" element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
