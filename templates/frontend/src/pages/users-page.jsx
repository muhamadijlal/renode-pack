/**
 * Example page that needs the "users.read" permission:
 * loads data from an API protected by Permission Based Access Control.
 */
import { useEffect, useState } from 'react';
import { getErrorMessage } from '../lib/http-client';
import { getUsers } from '../services/user.service';

export function UsersPage() {
  const [users, setUsers] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getUsers()
      .then(({ users: userList }) => setUsers(userList))
      .catch((error) => setErrorMessage(getErrorMessage(error)))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <p className="text-gray-500">Loading data...</p>;
  if (errorMessage) return <p className="text-red-600">{errorMessage}</p>;

  return (
    <div className="overflow-hidden rounded-lg bg-white shadow">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-gray-600">
          <tr>
            <th className="px-4 py-2">ID</th>
            <th className="px-4 py-2">Name</th>
            <th className="px-4 py-2">Email</th>
            <th className="px-4 py-2">Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-t">
              <td className="px-4 py-2">{user.id}</td>
              <td className="px-4 py-2">{user.name}</td>
              <td className="px-4 py-2">{user.email}</td>
              <td className="px-4 py-2">{user.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
