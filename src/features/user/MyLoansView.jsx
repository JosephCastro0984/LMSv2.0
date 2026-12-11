import { BookMarked } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLibrary } from '../../context/LibraryContext'
import StatusBadge from '../../components/ui/StatusBadge'
import { tableWrapClass, theadClass } from '../../components/ui/styles'

export default function MyLoansView({ onNavigate }) {
  const { session } = useAuth()
  const { loanDetails } = useLibrary()
  const member = session.user

  const loans = loanDetails.filter((l) => l.member_id === member.id)

  return (
    <div className="space-y-4">
      <div className={tableWrapClass}>
        <div className="p-4 border-b border-dark-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-strong flex items-center gap-2">
              <BookMarked className="w-4 h-4 text-emerald-400" />
              <span>My Borrowing History &amp; Active Checkouts</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Showing borrowing records for {member.name} ({member.email})
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('user-browse')}
            className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-dark-bg hover:bg-dark-hover border border-dark-border text-xs text-emerald-400 font-medium transition-all"
          >
            + Reserve Another Book
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className={theadClass}>
              <tr>
                <th className="p-3.5">Loan ID</th>
                <th className="p-3.5">Book Title</th>
                <th className="p-3.5">Issue Date</th>
                <th className="p-3.5">Due / Pick Up By</th>
                <th className="p-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border">
              {loans.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-gray-400 text-xs">
                    You have no borrowing records yet. Visit{' '}
                    <button type="button" onClick={() => onNavigate('user-browse')} className="text-emerald-400 underline">
                      Browse Library
                    </button>{' '}
                    to check book availability.
                  </td>
                </tr>
              ) : (
                loans.map((l) => (
                  <tr key={l.id} className="hover:bg-dark-hover/50 transition-colors">
                    <td className="p-3.5 font-mono text-gray-400">#{l.id}</td>
                    <td className="p-3.5 font-semibold text-strong">{l.title}</td>
                    <td className="p-3.5 font-mono text-gray-400">{l.issue_date || '—'}</td>
                    <td className={`p-3.5 font-mono ${l.status === 'Reserved' ? 'text-amber-400' : 'text-gray-400'}`}>
                      {l.status === 'Reserved' ? `Pick up by ${l.pickup_deadline || l.due_date}` : l.due_date || '—'}
                    </td>
                    <td className="p-3.5">
                      <StatusBadge status={l.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
