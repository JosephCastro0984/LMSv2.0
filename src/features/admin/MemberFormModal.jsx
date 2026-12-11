import { useState } from 'react'
import { Pencil, UserPlus } from 'lucide-react'
import { useLibrary } from '../../context/LibraryContext'
import { useToast } from '../../context/ToastContext'
import Field from '../../components/ui/Field'
import Modal from '../../components/ui/Modal'
import { cancelBtnClass, inputClass } from '../../components/ui/styles'
import { DEPARTMENTS, EMAIL_DOMAIN, EMAIL_PATTERN } from '../../lib/constants'

// Registers a member when `member` is null, edits one otherwise
export default function MemberFormModal({ member, onClose }) {
  const { addMember, updateMember } = useLibrary()
  const showToast = useToast()
  const isEdit = Boolean(member)

  const [name, setName] = useState(member?.name ?? '')
  const [email, setEmail] = useState(member?.email ?? '')
  const [role, setRole] = useState(member?.role ?? 'Student')
  const [department, setDepartment] = useState(member?.department || DEPARTMENTS[0])
  const [password, setPassword] = useState('student123')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()
    const dept = role === 'Student' ? department : ''

    if (!cleanName || !cleanEmail) {
      showToast('Please complete all member information.', 'error')
      return
    }
    if (!cleanEmail.endsWith(EMAIL_DOMAIN)) {
      showToast(`Please use a valid ${EMAIL_DOMAIN} email address.`, 'error')
      return
    }

    setBusy(true)
    const ok = isEdit
      ? await updateMember(member.id, { name: cleanName, email: cleanEmail, role, department: dept })
      : await addMember({ name: cleanName, email: cleanEmail, role, department: dept, password })
    setBusy(false)
    if (ok) onClose()
  }

  return (
    <Modal
      title={isEdit ? 'Edit Member' : 'Register New Member'}
      icon={isEdit ? <Pencil className="w-4 h-4 text-sky-400" /> : <UserPlus className="w-4 h-4 text-sky-400" />}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <Field label="Full Name">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="e.g. Alex Johnson"
            className={inputClass}
          />
        </Field>

        <Field
          label="Institutional Email Address"
          hint={
            <p className="text-[11px] text-gray-400 mt-1">
              Must end with <span className="font-mono text-sky-400">{EMAIL_DOMAIN}</span>
            </p>
          }
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            pattern={EMAIL_PATTERN}
            title={`Please use a valid ${EMAIL_DOMAIN} email address`}
            placeholder="alex@sjp2cd.edu.ph"
            className={inputClass}
          />
        </Field>

        <Field label="Role / Affiliation">
          <select value={role} onChange={(e) => setRole(e.target.value)} className={inputClass}>
            <option value="Student">Student</option>
            <option value="Faculty">Faculty</option>
            <option value="Researcher">Researcher</option>
          </select>
        </Field>

        {role === 'Student' && (
          <Field label="Department">
            <select value={department} onChange={(e) => setDepartment(e.target.value)} className={inputClass}>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
        )}

        {!isEdit && (
          <Field label="Account Password">
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              placeholder="Set login password"
              className={`${inputClass} font-mono`}
            />
          </Field>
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
            {isEdit ? 'Save Changes' : 'Register'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
