import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-2">
      <h1 className="text-3xl font-bold">404</h1>
      <p className="text-gray-600">Halaman tidak ditemukan.</p>
      <Link to="/" className="text-blue-600 hover:underline">
        Kembali ke beranda
      </Link>
    </div>
  );
}
