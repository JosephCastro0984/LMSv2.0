export default function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-gray-300 mb-1">{label}</span>
      {children}
      {hint}
    </label>
  )
}
