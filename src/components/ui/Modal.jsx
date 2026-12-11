import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({ title, icon, onClose, children }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-dark-card border border-dark-border rounded-xl w-full max-w-md overflow-hidden shadow-2xl">
        <div className="px-5 py-4 bg-dark-sidebar border-b border-dark-border flex items-center justify-between">
          <h3 className="text-sm font-semibold text-strong flex items-center gap-2">
            {icon}
            {title}
          </h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-strong" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
