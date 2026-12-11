import { useState } from 'react'
import { Search } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLibrary } from '../../context/LibraryContext'
import { MAX_USER_LOANS, isActiveStatus } from '../../lib/constants'

export default function BrowseView() {
  const { session } = useAuth()
  const { books, borrowings, reserveBook } = useLibrary()
  const member = session.user

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')

  const myActiveLoans = borrowings.filter((l) => l.member_id === member.id && isActiveStatus(l.status))
  const categories = [...new Set(books.map((b) => b.category))]
  const availableTitles = books.filter((b) => b.available_copies > 0).length

  const q = search.toLowerCase()
  const filtered = books.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.toLowerCase().includes(q)
    const matchesCat = category === 'All' || b.category === category
    return matchesSearch && matchesCat
  })

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="bg-gradient-to-r from-dark-card via-dark-card to-emerald-950/30 border border-dark-border rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-400">
            SJP2CD Digital Library Portal
          </span>
          <h2 className="text-xl font-bold text-strong mt-0.5">Welcome back, {member.name}!</h2>
          <p className="text-xs text-gray-400 mt-1">
            Browse available titles and reserve books, then pick them up at the library before the deadline.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="px-3.5 py-2 rounded-xl bg-dark-bg border border-dark-border text-center">
            <p className="text-[10px] font-mono text-gray-400 uppercase">Active Loans</p>
            <p className="text-base font-bold text-emerald-400">
              {myActiveLoans.length} / {MAX_USER_LOANS}
            </p>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-dark-bg border border-dark-border text-center">
            <p className="text-[10px] font-mono text-gray-400 uppercase">Available Titles</p>
            <p className="text-base font-bold text-strong">{availableTitles}</p>
          </div>
        </div>
      </div>

      {/* Search & category filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-dark-card p-4 border border-dark-border rounded-xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, author, or ISBN..."
            className="w-full bg-dark-input border border-dark-border rounded-lg pl-9 pr-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-emerald-500"
          />
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full sm:w-48 bg-dark-input border border-dark-border rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Book cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 && (
          <div className="col-span-full bg-dark-card border border-dark-border rounded-xl p-10 text-center text-gray-400 text-xs">
            No matching books found in the catalog.
          </div>
        )}

        {filtered.map((b) => {
          const inStock = b.available_copies > 0
          const myLoan = myActiveLoans.find((l) => l.book_id === b.id)

          return (
            <div
              key={b.id}
              className="bg-dark-card border border-dark-border rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-emerald-500/40 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-brand-500/10 border border-brand-500/20 text-brand-400 text-[10px] font-medium">
                    {b.category}
                  </span>
                  <span className="font-mono text-[10px] text-gray-500">{b.isbn}</span>
                </div>
                <h3 className="text-sm font-bold text-strong leading-snug">{b.title}</h3>
                <p className="text-xs text-gray-400">by {b.author}</p>
              </div>

              <div className="pt-3 border-t border-dark-border flex items-center justify-between gap-2">
                <div className="text-xs">
                  <span className={`font-semibold ${inStock ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {b.available_copies}
                  </span>
                  <span className="text-gray-500"> of {b.total_copies} available</span>
                </div>

                {myLoan ? (
                  myLoan.status === 'Reserved' ? (
                    <span className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border bg-amber-500/10 border-amber-500/30 text-amber-400">
                      Reserved by you
                    </span>
                  ) : (
                    <span className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border bg-sky-500/10 border-sky-500/30 text-sky-400">
                      Borrowed by you
                    </span>
                  )
                ) : inStock ? (
                  <button
                    type="button"
                    onClick={() => reserveBook(b.id, member.id)}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
                  >
                    Reserve
                  </button>
                ) : (
                  <span className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border bg-rose-500/10 border-rose-500/30 text-rose-400">
                    Out of Stock
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
