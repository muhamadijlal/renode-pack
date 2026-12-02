import { useSelector } from 'react-redux';
import { selectUser } from '../store/slices/auth-slice';

export function DashboardPage() {
  const user = useSelector(selectUser);

  return (
    <div className="rounded-lg bg-white p-6 shadow">
      <h1 className="text-xl font-semibold">Halo, {user.name} 👋</h1>
      <p className="mt-2 text-gray-600">
        Kamu login sebagai <b>{user.role}</b> dengan email {user.email}.
      </p>
    </div>
  );
}
