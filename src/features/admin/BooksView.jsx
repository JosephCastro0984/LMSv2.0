import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { useLibrary } from '../../context/LibraryContext'
import { inputClass, tableWrapClass, theadClass } from '../../components/ui/styles'
import BookFormModal from './BookFormModal'

export default function BooksView({ onQuickIssue }) {
  const { books, deleteBook } = useLibrary()
  const [search, setSearch] = useState('')
  const [bookModal, setBookModal] = useState(null) // null | { book: null } (add) | { book } (edit)

  const q = search.toLowerCase()
  const filtered = books.filter(
    (b) =>
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q)
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-dark-card p-4 border border-dark-border rounded-xl">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, author, category..."
            className="w-full bg-dark-input border border-dark-border rounded-lg pl-9 pr-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-500"
          />
        </div>

        <button
          type="button"
          onClick={() => setBookModal({ book: null })}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Book Title</span>
        </button>
      </div>

      <div className={tableWrapClass}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className={theadClass}>
              <tr>
                <th className="p-3.5">Book Title &amp; Author</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">ISBN</th>
                <th className="p-3.5">Available Stock</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-dark-hover/50 transition-colors">
                  <td className="p-3.5">
                    <div className="font-semibold text-strong">{b.title}</div>
                    <div className="text-[11px] text-gray-400">{b.author}</div>
                  </td>
                  <td className="p-3.5">
                    <span className="px-2 py-0.5 rounded bg-brand-500/10 border border-brand-500/20 text-brand-400 text-[11px] font-medium">
                      {b.category}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono text-gray-400">{b.isbn}</td>
                  <td className="p-3.5">
                    <span className={`font-semibold ${b.available_copies > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {b.available_copies}
                    </span>
                    <span className="text-gray-500"> / {b.total_copies}</span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setBookModal({ book: b })}
                        className="px-2.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-xs text-amber-400 transition-all"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBook(b.id)}
                        className="px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-xs text-rose-400 transition-all"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickIssue(b.id)}
                        disabled={b.available_copies === 0}
                        className="px-2.5 py-1 rounded bg-dark-bg hover:bg-dark-hover border border-dark-border text-xs text-brand-400 hover:text-brand-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      >
                        Checkout
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-400">
                    No books found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {bookModal && <BookFormModal book={bookModal.book} onClose={() => setBookModal(null)} />}
    </div>
  )
}
