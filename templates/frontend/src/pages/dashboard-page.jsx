import { useSelector } from 'react-redux';
import { selectUser } from '../store/slices/auth-slice';

export function DashboardPage() {
  const user = useSelector(selectUser);

  return (
    <div className="space-y-2 rounded-lg bg-white p-6 shadow">
      <h1 className="text-xl font-semibold">Hello, {user.name} 👋</h1>
      <p className="text-gray-600">
        You are logged in as <b>{user.email}</b> with the role <b>{user.role}</b>.
      </p>
      <p className="text-gray-600">
        Permissions:{' '}
        {user.permissions.length > 0 ? <code>{user.permissions.join(', ')}</code> : <i>none</i>}
      </p>
    </div>
  );
}
