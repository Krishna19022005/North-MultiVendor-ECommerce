function Input({
  label,
  error,
  id,
  className = "",
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-[#292B25]"
        >
          {label}
        </label>
      )}

      <input
        id={id}
        className={`w-full rounded-md border border-[#DED7CB] bg-white px-4 py-2.5 text-sm outline-none transition focus:border-[#66734A] focus:ring-2 focus:ring-[#66734A]/15 ${className}`}
        {...props}
      />

      {error && (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}

export default Input;
