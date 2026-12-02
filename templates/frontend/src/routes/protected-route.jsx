/**
 * Page guards (frontend side).
 *   <ProtectedRoute />                                              -> must be logged in
 *   <ProtectedRoute requiredPermissions={[PERMISSIONS.USERS_READ]} /> -> logged in + has permission
 *
 * Note: this only controls what is shown. Real security is checked by the backend.
 */
import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router';
import { hasPermissions } from '../lib/permissions';
import { selectIsAuthenticated, selectIsCheckingSession, selectUser } from '../store/slices/auth-slice';

export function ProtectedRoute({ requiredPermissions }) {
  const user = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isCheckingSession = useSelector(selectIsCheckingSession);
  const location = useLocation();

  if (isCheckingSession) {
    return <p className="p-6 text-gray-500">Loading session...</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!hasPermissions(user, requiredPermissions)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}

/**
 * The opposite of ProtectedRoute: login/register pages cannot be opened when already logged in.
 */
export function GuestRoute() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isCheckingSession = useSelector(selectIsCheckingSession);

  if (isCheckingSession) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;
  return <Outlet />;
}
