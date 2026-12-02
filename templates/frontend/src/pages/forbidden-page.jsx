import { Link } from 'react-router';

export function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-2">
      <h1 className="text-3xl font-bold">403</h1>
      <p className="text-gray-600">You do not have permission to open this page.</p>
      <Link to="/" className="text-blue-600 hover:underline">
        Back to home
      </Link>
    </div>
  );
}
