import { useState } from 'react'
import { BookUp } from 'lucide-react'
import { useLibrary } from '../../context/LibraryContext'
import { useToast } from '../../context/ToastContext'
import Field from '../../components/ui/Field'
import Modal from '../../components/ui/Modal'
import { cancelBtnClass, inputClass } from '../../components/ui/styles'
import { addDaysISO, toLocalISODate } from '../../lib/dates'

export default function IssueBookModal({ initialBookId, onClose }) {
  const { books, members, issueBook } = useLibrary()
  const showToast = useToast()

  const availableBooks = books.filter((b) => b.available_copies > 0)

  const [bookId, setBookId] = useState(String(initialBookId ?? availableBooks[0]?.id ?? ''))
  const [memberId, setMemberId] = useState(String(members[0]?.id ?? ''))
  const [issueDate, setIssueDate] = useState(toLocalISODate())
  const [dueDate, setDueDate] = useState(addDaysISO(14))
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!bookId || !memberId) {
      showToast('Please select a book and a member.', 'error')
      return
    }
    if (dueDate < issueDate) {
      showToast('Due date cannot be before the issue date.', 'error')
      return
    }

    setBusy(true)
    const ok = await issueBook({
      bookId: Number(bookId),
      memberId: Number(memberId),
      issueDate,
      dueDate,
    })
    setBusy(false)
    if (ok) onClose()
  }

  return (
    <Modal title="Issue Book Checkout" icon={<BookUp className="w-4 h-4 text-brand-500" />} onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <Field label="Select Book">
          <select value={bookId} onChange={(e) => setBookId(e.target.value)} required className={inputClass}>
            {availableBooks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title} (Available: {b.available_copies})
              </option>
            ))}
          </select>
        </Field>

        <Field label="Select Member">
          <select value={memberId} onChange={(e) => setMemberId(e.target.value)} required className={inputClass}>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.role})
              </option>
            ))}
          </select>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Issue Date">
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              required
              className={inputClass}
            />
          </Field>
          <Field label="Due Date">
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
              className={inputClass}
            />
          </Field>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className={cancelBtnClass}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-md shadow-brand-500/20 disabled:opacity-60"
          >
            Confirm Checkout
          </button>
        </div>
      </form>
    </Modal>
  )
}
