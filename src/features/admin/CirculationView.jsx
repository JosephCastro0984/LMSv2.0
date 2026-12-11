import { RefreshCw } from 'lucide-react'
import { useLibrary } from '../../context/LibraryContext'
import StatusBadge from '../../components/ui/StatusBadge'
import { tableWrapClass, theadClass } from '../../components/ui/styles'

export default function CirculationView() {
  const { loanDetails, confirmPickup, returnBook } = useLibrary()

  return (
    <div className="space-y-4">
      <div className={tableWrapClass}>
        <div className="p-4 border-b border-dark-border flex items-center justify-between">
          <h3 className="text-sm font-semibold text-strong flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-emerald-400" />
            Active &amp; Past Borrowing Records
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className={theadClass}>
              <tr>
                <th className="p-3.5">Loan ID</th>
                <th className="p-3.5">Book Title</th>
                <th className="p-3.5">Member Name</th>
                <th className="p-3.5">Issue Date</th>
                <th className="p-3.5">Due / Pick Up By</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border">
              {loanDetails.map((l) => {
                const isReserved = l.status === 'Reserved'
                return (
                  <tr key={l.id} className="hover:bg-dark-hover/50 transition-colors">
                    <td className="p-3.5 font-mono text-gray-400">#{l.id}</td>
                    <td className="p-3.5 font-semibold text-strong">{l.title}</td>
                    <td className="p-3.5 text-gray-300">{l.name}</td>
                    <td className="p-3.5 font-mono text-gray-400">{l.issue_date || '—'}</td>
                    <td className="p-3.5 font-mono text-gray-400">
                      {isReserved ? (
                        <span className="text-amber-400">Pick up by {l.pickup_deadline || l.due_date}</span>
                      ) : (
                        l.due_date || '—'
                      )}
                    </td>
                    <td className="p-3.5">
                      <StatusBadge status={l.status} />
                    </td>
                    <td className="p-3.5 text-right">
                      {isReserved ? (
                        <button
                          type="button"
                          onClick={() => confirmPickup(l.id)}
                          className="px-2.5 py-1 rounded bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-xs text-amber-400 font-medium transition-all"
                        >
                          Confirm Pickup
                        </button>
                      ) : l.status === 'Issued' || l.status === 'Overdue' ? (
                        <button
                          type="button"
                          onClick={() => returnBook(l.id)}
                          className="px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-xs text-emerald-400 font-medium transition-all"
                        >
                          Check In
                        </button>
                      ) : (
                        <span className="text-gray-600 text-[11px]">{l.status === 'Expired' ? 'Expired' : 'Completed'}</span>
                      )}
                    </td>
                  </tr>
                )
              })}
              {loanDetails.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-400">
                    No borrowing records yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
