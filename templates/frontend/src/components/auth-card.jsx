/**
 * Kerangka tampilan untuk halaman login & register (DRY).
 */
export function AuthCard({ title, errorMessage, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-sm space-y-4 rounded-lg bg-white p-6 shadow">
        <h1 className="text-xl font-semibold">{title}</h1>
        {errorMessage && (
          <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{errorMessage}</p>
        )}
        {children}
      </div>
    </div>
  );
}

export function SubmitButton({ isLoading, children }) {
  return (
    <button
      type="submit"
      disabled={isLoading}
      className="w-full rounded-md bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
    >
      {isLoading ? 'Memproses...' : children}
    </button>
  );
}
