/**
 * Daftar SEMUA halaman. Halaman baru cukup didaftarkan di sini.
 */
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { BrowserRouter, Route, Routes } from 'react-router';
import { MainLayout } from '../components/main-layout';
import { ROLES } from '../constants/roles';
import { AdminUsersPage } from '../pages/admin-users-page';
import { DashboardPage } from '../pages/dashboard-page';
import { ForbiddenPage } from '../pages/forbidden-page';
import { LoginPage } from '../pages/login-page';
import { NotFoundPage } from '../pages/not-found-page';
import { RegisterPage } from '../pages/register-page';
import { restoreSession } from '../store/slices/auth-slice';
import { GuestRoute, ProtectedRoute } from './protected-route';

export function AppRouter() {
  const dispatch = useDispatch();

  // Cek sesi login sekali saat aplikasi pertama dibuka
  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Hanya untuk yang BELUM login */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Wajib login */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DashboardPage />} />

            {/* Wajib login + role admin */}
            <Route element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]} />}>
              <Route path="/admin/users" element={<AdminUsersPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="/forbidden" element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
