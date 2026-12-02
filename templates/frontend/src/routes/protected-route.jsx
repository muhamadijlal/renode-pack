/**
 * Penjaga halaman (sisi frontend).
 *   <ProtectedRoute />                       -> wajib login
 *   <ProtectedRoute allowedRoles={['admin']} -> wajib login + role admin
 *
 * Catatan: ini hanya untuk tampilan. Keamanan sebenarnya tetap dicek di backend.
 */
import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router';
import {
  selectIsAuthenticated,
  selectIsCheckingSession,
  selectUser,
} from '../store/slices/auth-slice';

export function ProtectedRoute({ allowedRoles }) {
  const user = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isCheckingSession = useSelector(selectIsCheckingSession);
  const location = useLocation();

  if (isCheckingSession) {
    return <p className="p-6 text-gray-500">Memuat sesi...</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const hasAccess = !allowedRoles || allowedRoles.includes(user.role);
  if (!hasAccess) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}

/**
 * Kebalikan ProtectedRoute: halaman login/register tidak bisa dibuka kalau sudah login.
 */
export function GuestRoute() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isCheckingSession = useSelector(selectIsCheckingSession);

  if (isCheckingSession) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <Outlet />;
}
