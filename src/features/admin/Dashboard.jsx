import { Activity, AlertTriangle, BookOpen, BookmarkCheck, PieChart, Users } from 'lucide-react'
import { useLibrary } from '../../context/LibraryContext'

function StatCard({ label, value, valueClass = 'text-strong', iconBox, icon: Icon }) {
  return (
    <div className="bg-dark-card p-4 border border-dark-border rounded-xl flex items-center justify-between">
      <div>
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <h3 className={`text-2xl font-bold mt-1 ${valueClass}`}>{value}</h3>
      </div>
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconBox}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { books, members, borrowings, categoryTotals, loanDetails } = useLibrary()

  const checkouts = borrowings.filter((l) => l.status === 'Issued' || l.status === 'Overdue')
  const overdue = borrowings.filter((l) => l.status === 'Overdue')
  const maxCat = Math.max(...categoryTotals.map((c) => c.cat_total), 1)
  const recent = loanDetails.slice(0, 4)

  const dotClass = (status) =>
    status === 'Issued'
      ? 'bg-emerald-400'
      : status === 'Overdue'
        ? 'bg-rose-500'
        : status === 'Reserved'
          ? 'bg-amber-400'
          : 'bg-gray-500'

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard label="Total Titles" value={books.length} iconBox="bg-indigo-500/10 text-indigo-400" icon={BookOpen} />
        <StatCard label="Active Members" value={members.length} iconBox="bg-sky-500/10 text-sky-400" icon={Users} />
        <StatCard
          label="Active Checkouts"
          value={checkouts.length}
          valueClass="text-emerald-400"
          iconBox="bg-emerald-500/10 text-emerald-400"
          icon={BookmarkCheck}
        />
        <StatCard
          label="Overdue Returns"
          value={overdue.length}
          valueClass="text-rose-500"
          iconBox="bg-rose-500/10 text-rose-400"
          icon={AlertTriangle}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-dark-card border border-dark-border rounded-xl p-5">
          <h3 className="text-sm font-semibold text-strong mb-4 flex items-center gap-2">
            <PieChart className="w-4 h-4 text-brand-500" />
            Category Inventory
          </h3>
          <div className="space-y-3">
            {categoryTotals.map((c) => (
              <div key={c.category}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-300 font-medium">{c.category}</span>
                  <span className="text-gray-400 font-mono">{c.cat_total} copies</span>
                </div>
                <div className="w-full h-2 bg-dark-bg rounded-full overflow-hidden border border-dark-border">
                  <div className="h-full bg-brand-500 rounded-full" style={{ width: `${(c.cat_total / maxCat) * 100}%` }} />
                </div>
              </div>
            ))}
            {categoryTotals.length === 0 && <p className="text-xs text-gray-400">No books in the catalog yet.</p>}
          </div>
        </div>

        <div className="bg-dark-card border border-dark-border rounded-xl p-5 flex flex-col">
          <h3 className="text-sm font-semibold text-strong mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            Recent Borrowing Stream
          </h3>
          <div className="space-y-3 flex-1 overflow-y-auto max-h-[220px]">
            {recent.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between p-2.5 rounded-lg bg-dark-bg border border-dark-border text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-2 h-2 rounded-full ${dotClass(r.status)}`}></div>
                  <div>
                    <p className="text-gray-200 font-medium">{r.title}</p>
                    <p className="text-[10px] text-gray-400">
                      {r.status === 'Reserved' ? 'Reserved by' : 'Borrowed by'} {r.name}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-gray-400">{r.issue_date || '—'}</span>
              </div>
            ))}
            {recent.length === 0 && <p className="text-xs text-gray-400">No borrowing activity yet.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
