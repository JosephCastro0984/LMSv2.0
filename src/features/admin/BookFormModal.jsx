import { useState } from 'react'
import { BookPlus, Pencil } from 'lucide-react'
import { useLibrary } from '../../context/LibraryContext'
import { useToast } from '../../context/ToastContext'
import Field from '../../components/ui/Field'
import Modal from '../../components/ui/Modal'
import { cancelBtnClass, inputClass } from '../../components/ui/styles'

// Adds a book when `book` is null, edits it otherwise
export default function BookFormModal({ book, onClose }) {
  const { addBook, updateBook } = useLibrary()
  const showToast = useToast()
  const isEdit = Boolean(book)

  const [title, setTitle] = useState(book?.title ?? '')
  const [author, setAuthor] = useState(book?.author ?? '')
  const [category, setCategory] = useState(book?.category ?? '')
  const [isbn, setIsbn] = useState(book?.isbn ?? '')
  const [copies, setCopies] = useState(String(book?.total_copies ?? 3))
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    const fields = {
      title: title.trim(),
      author: author.trim(),
      category: category.trim(),
      isbn: isbn.trim(),
    }
    const count = parseInt(copies, 10)

    if (!fields.title || !fields.author || !fields.category || !fields.isbn || !Number.isInteger(count) || count < 1) {
      showToast('Please enter valid book information.', 'error')
      return
    }

    setBusy(true)
    const ok = isEdit
      ? await updateBook(book.id, { ...fields, totalCopies: count })
      : await addBook({ ...fields, copies: count })
    setBusy(false)
    if (ok) onClose()
  }

  return (
    <Modal
      title={isEdit ? 'Edit Book Details' : 'Add Book Title'}
      icon={isEdit ? <Pencil className="w-4 h-4 text-amber-400" /> : <BookPlus className="w-4 h-4 text-emerald-400" />}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="p-5 space-y-4">
        <Field label="Book Title">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="e.g. Clean Architecture"
            className={inputClass}
          />
        </Field>
        <Field label="Author">
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
            placeholder="e.g. Robert C. Martin"
            className={inputClass}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Category">
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              placeholder="Software Eng"
              className={inputClass}
            />
          </Field>
          <Field label="ISBN">
            <input
              type="text"
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
              required
              placeholder="978-0134494166"
              className={inputClass}
            />
          </Field>
        </div>
        <Field label="Total Copies">
          <input
            type="number"
            min="1"
            value={copies}
            onChange={(e) => setCopies(e.target.value)}
            required
            className={inputClass}
          />
        </Field>

        <div className="pt-2 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className={cancelBtnClass}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className={`px-4 py-2 rounded-lg text-white text-xs font-semibold shadow-md disabled:opacity-60 ${
              isEdit ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20'
            }`}
          >
            {isEdit ? 'Update Book' : 'Save Book'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
