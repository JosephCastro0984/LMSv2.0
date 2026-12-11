import { useState } from 'react'
import { Search, UserPlus } from 'lucide-react'
import { useLibrary } from '../../context/LibraryContext'
import { tableWrapClass, theadClass } from '../../components/ui/styles'
import MemberFormModal from './MemberFormModal'

export default function MembersView() {
  const { members, activeLoanCount, deleteMember } = useLibrary()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [memberModal, setMemberModal] = useState(null) // null | { member: null } (add) | { member } (edit)

  const q = search.toLowerCase()
  const filtered = members.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(q) ||
      (m.email || '').toLowerCase().includes(q) ||
      (m.department || '').toLowerCase().includes(q)
    const matchesRole = roleFilter === 'All' || m.role === roleFilter
    return matchesSearch && matchesRole
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-dark-card p-4 border border-dark-border rounded-xl">
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email or department..."
              className="w-full bg-dark-input border border-dark-border rounded-lg pl-9 pr-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-500"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full sm:w-40 bg-dark-input border border-dark-border rounded-lg px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-brand-500"
          >
            <option value="All">All Roles</option>
            <option value="Student">Students Only</option>
            <option value="Faculty">Faculty</option>
            <option value="Researcher">Researchers</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setMemberModal({ member: null })}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register Member</span>
        </button>
      </div>

      <div className={tableWrapClass}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-300">
            <thead className={theadClass}>
              <tr>
                <th className="p-3.5">Member Name</th>
                <th className="p-3.5">Email</th>
                <th className="p-3.5">Role</th>
                <th className="p-3.5">Department</th>
                <th className="p-3.5">Joined Date</th>
                <th className="p-3.5 text-center">Active Loans</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border">
              {filtered.map((m) => {
                const loanCount = activeLoanCount(m.id)
                const badgeStyle =
                  m.role === 'Student'
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                    : 'bg-sky-500/10 border-sky-500/20 text-sky-400'
                return (
                  <tr key={m.id} className="hover:bg-dark-hover/50 transition-colors">
                    <td className="p-3.5 font-semibold text-strong">{m.name}</td>
                    <td className="p-3.5 font-mono text-gray-400">{m.email}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded border text-[11px] ${badgeStyle}`}>{m.role}</span>
                    </td>
                    <td className="p-3.5 text-gray-300">{m.department || '—'}</td>
                    <td className="p-3.5 text-gray-400 font-mono">{m.joined_date}</td>
                    <td
                      className={`p-3.5 text-center font-mono font-semibold ${
                        loanCount > 0 ? 'text-amber-400' : 'text-gray-500'
                      }`}
                    >
                      {loanCount}
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setMemberModal({ member: m })}
                          className="px-2.5 py-1 rounded bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 text-xs text-sky-400 transition-all"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteMember(m.id)}
                          className="px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-xs text-rose-400 transition-all"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-400">
                    No members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {memberModal && <MemberFormModal member={memberModal.member} onClose={() => setMemberModal(null)} />}
    </div>
  )
}
