/**
 * Layout untuk halaman yang butuh login: navbar + isi halaman.
 */
import { useDispatch, useSelector } from 'react-redux';
import { Link, Outlet } from 'react-router';
import { env } from '../config/env';
import { ROLES } from '../constants/roles';
import { logout, selectUser } from '../store/slices/auth-slice';

export function MainLayout() {
  const user = useSelector(selectUser);
  const dispatch = useDispatch();
  const isAdmin = user.role === ROLES.ADMIN;

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="flex items-center justify-between bg-white px-6 py-3 shadow">
        <div className="flex items-center gap-4">
          <Link to="/" className="font-semibold">
            {env.appName}
          </Link>
          {isAdmin && (
            <Link to="/admin/users" className="text-sm text-gray-600 hover:text-gray-900">
              Kelola User
            </Link>
          )}
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-gray-600">
            {user.name} ({user.role})
          </span>
          <button onClick={() => dispatch(logout())} className="rounded-md border px-3 py-1 hover:bg-gray-50">
            Logout
          </button>
        </div>
      </nav>
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
}
