import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

export default function PasswordInput({
  value,
  onChange,
  placeholder,
  minLength,
  leftIcon,
  autoComplete,
  required = true,
}) {
  const [show, setShow] = useState(false)

  return (
    <div className="relative">
      {leftIcon && <span className="absolute left-3 top-3 text-gray-500">{leftIcon}</span>}
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`w-full bg-dark-input border border-dark-border rounded-lg ${
          leftIcon ? 'pl-9' : 'pl-3'
        } pr-10 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-brand-500`}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-200"
        title="Show/Hide Password"
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  )
}
