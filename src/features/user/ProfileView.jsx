import { Gauge } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useLibrary } from '../../context/LibraryContext'
import { EMAIL_DOMAIN, MAX_USER_LOANS } from '../../lib/constants'

export default function ProfileView() {
  const { session } = useAuth()
  const { members, activeLoanCount } = useLibrary()

  // Prefer the freshest copy of the profile, fall back to the signed-in record
  const member = members.find((m) => m.id === session.user.id) || session.user
  const activeCount = activeLoanCount(member.id)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Digital library ID card */}
        <div className="bg-gradient-to-br from-dark-sidebar via-dark-card to-emerald-950/40 border border-emerald-500/30 rounded-2xl p-6 shadow-xl flex flex-col justify-between space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
                St. John Paul II College of Davao
              </span>
              <h3 className="text-lg font-bold text-strong mt-0.5">Digital Library Pass</h3>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
              {member.role}
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-2xl font-bold text-strong tracking-tight">{member.name}</p>
            <p className="text-xs font-mono text-gray-400">{member.email}</p>
          </div>

          <div className="pt-4 border-t border-dark-border/80 flex items-center justify-between text-xs font-mono">
            <div>
              <span className="text-gray-500 block text-[10px]">PATRON ID</span>
              <span className="text-gray-200 font-semibold">SJP2CD-{String(member.id).padStart(4, '0')}</span>
            </div>
            {member.department && (
              <div>
                <span className="text-gray-500 block text-[10px]">DEPARTMENT</span>
                <span className="text-gray-200 font-semibold">{member.department}</span>
              </div>
            )}
            <div>
              <span className="text-gray-500 block text-[10px]">MEMBER SINCE</span>
              <span className="text-gray-200 font-semibold">{member.joined_date}</span>
            </div>
            <div>
              <span className="text-gray-500 block text-[10px]">STATUS</span>
              <span className="text-emerald-400 font-semibold">ACTIVE</span>
            </div>
          </div>
        </div>

        {/* Quota card */}
        <div className="bg-dark-card border border-dark-border rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-strong flex items-center gap-2">
              <Gauge className="w-4 h-4 text-emerald-400" />
              <span>Borrowing Quota &amp; Privileges</span>
            </h3>
            <p className="text-xs text-gray-400">
              Each verified <span className="font-mono text-gray-300">{EMAIL_DOMAIN}</span> member may hold up to{' '}
              {MAX_USER_LOANS} books (loans and reservations) at a time, for 14 days per loan.
            </p>

            <div className="pt-2">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-gray-300">Current Active Checkouts</span>
                <span className="font-mono text-emerald-400 font-semibold">
                  {activeCount} / {MAX_USER_LOANS} Books
                </span>
              </div>
              <div className="w-full h-2.5 bg-dark-bg rounded-full overflow-hidden border border-dark-border">
                <div
                  className="h-full bg-emerald-500 rounded-full transition-all"
                  style={{ width: `${Math.min((activeCount / MAX_USER_LOANS) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
