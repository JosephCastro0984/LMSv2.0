import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Field from './ui/Field'
import Modal from './ui/Modal'
import PasswordInput from './ui/PasswordInput'
import { cancelBtnClass } from './ui/styles'

export default function ChangePasswordModal({ onClose }) {
  const { changePassword } = useAuth()
  const showToast = useToast()

  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (next.length < 6) return setError('New password must be at least 6 characters.')
    if (next === current) return setError('New password must be different from the current password.')
    if (next !== confirm) return setError('New password and confirmation do not match.')

    setBusy(true)
    try {
      const result = await changePassword(current, next)
      if (result.error) {
        setError(result.error)
        return
      }
      showToast('Password updated successfully.', 'success')
      onClose()
    } catch (err) {
      console.error('Change password error:', err)
      setError('Failed to update password: ' + err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal title="Change Password" icon={<KeyRound className="w-4 h-4 text-brand-400" />} onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <Field label="Current Password">
          <PasswordInput
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            placeholder="Enter current password"
            autoComplete="current-password"
          />
        </Field>
        <Field label="New Password">
          <PasswordInput
            value={next}
            onChange={(e) => setNext(e.target.value)}
            placeholder="Min. 6 characters"
            minLength={6}
            autoComplete="new-password"
          />
        </Field>
        <Field label="Confirm New Password">
          <PasswordInput
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter new password"
            minLength={6}
            autoComplete="new-password"
          />
        </Field>

        {error && (
          <p className="text-[11px] text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2">{error}</p>
        )}

        <div className="pt-2 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className={cancelBtnClass}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-md shadow-brand-500/20 disabled:opacity-60"
          >
            {busy ? 'Updating…' : 'Update Password'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
