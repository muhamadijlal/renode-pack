/**
 * Input form yang dipakai ulang (label + input + pesan error).
 *   <FormInput label="Email" name="email" type="email" error={fieldErrors.email} />
 */
export function FormInput({ label, name, error, ...inputProps }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <input
        name={name}
        className={`w-full rounded-md border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
        {...inputProps}
      />
      {error && <span className="text-sm text-red-600">{error}</span>}
    </label>
  );
}
