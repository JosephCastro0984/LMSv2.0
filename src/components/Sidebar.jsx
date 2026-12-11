import {
  BookMarked,
  BookOpen,
  CreditCard,
  Database,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  Library,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLibrary } from '../context/LibraryContext'

function NavButton({ active, onClick, icon: Icon, label, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${
        active ? 'nav-active ' : ''
      }w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-gray-400 hover:text-gray-100 hover:bg-dark-hover transition-all`}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
      {children}
    </button>
  )
}

export default function Sidebar({ area, view, onNavigate, open, onClose, onChangePassword }) {
  const { session, logout, switchPortal } = useAuth()
  const { books, members, borrowings, activeLoanCount, pendingReservationCount } = useLibrary()

  const isAdminArea = area === 'admin'
  const patron = session.role === 'User' ? session.user : null
  const myLoanCount = patron ? activeLoanCount(patron.id) : 0
  const recordCount = books.length + members.length + borrowings.length

  return (
    <aside
      className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-dark-sidebar border-r border-dark-border flex flex-col shrink-0 justify-between select-none transform ${
        open ? 'translate-x-0' : '-translate-x-full'
      } md:translate-x-0 transition-transform duration-200`}
    >
      <div>
        {/* Logo & branding */}
        <div className="p-5 border-b border-dark-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl bg-gradient-to-tr flex items-center justify-center text-white shadow-lg transition-all ${
                isAdminArea
                  ? 'from-brand-600 to-indigo-400 shadow-brand-500/30'
                  : 'from-emerald-600 to-teal-400 shadow-emerald-500/30'
              }`}
            >
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-strong text-lg tracking-tight">LibTrack</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-500 border border-brand-500/30 font-semibold">
                  v2.0
                </span>
              </div>
              <p className="text-xs text-gray-400">{isAdminArea ? 'Admin DBMS Console' : 'Patron Self-Service'}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="md:hidden text-gray-400 hover:text-strong p-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Area switcher */}
        <div className="px-3 pt-3">
          <div className="p-1 bg-dark-bg border border-dark-border rounded-xl grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => !isAdminArea && switchPortal('admin')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isAdminArea ? 'bg-brand-600 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Area</span>
            </button>
            <button
              type="button"
              onClick={() => isAdminArea && switchPortal('user')}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                !isAdminArea ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>User Area</span>
            </button>
          </div>
        </div>

        {isAdminArea ? (
          <nav className="p-3 space-y-1 text-sm font-medium">
            <div className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-gray-500">Administration</div>
            <NavButton active={view === 'dashboard'} onClick={() => onNavigate('dashboard')} icon={LayoutDashboard} label="Dashboard" />
            <NavButton active={view === 'books'} onClick={() => onNavigate('books')} icon={BookOpen} label="Books Catalog" />
            <NavButton active={view === 'members'} onClick={() => onNavigate('members')} icon={Users} label="Members Directory" />
            <NavButton
              active={view === 'circulation'}
              onClick={() => onNavigate('circulation')}
              icon={RefreshCw}
              label="Circulation & Loans"
            >
              {pendingReservationCount > 0 && (
                <span className="ml-auto min-w-[18px] text-center px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold">
                  {pendingReservationCount}
                </span>
              )}
            </NavButton>
          </nav>
        ) : (
          <div className="p-3 space-y-3">
            {patron && (
              <div className="p-3 bg-dark-bg border border-dark-border rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">Authenticated Patron</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                    {patron.role}
                  </span>
                </div>
                <p className="text-xs font-semibold text-strong truncate pt-0.5">{patron.name}</p>
                <p className="text-[11px] font-mono text-gray-400 truncate">{patron.email}</p>
              </div>
            )}

            <nav className="space-y-1 text-sm font-medium">
              <div className="px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-gray-500">Patron Self-Service</div>
              <NavButton active={view === 'user-browse'} onClick={() => onNavigate('user-browse')} icon={Library} label="Browse Library" />
              <NavButton active={view === 'user-loans'} onClick={() => onNavigate('user-loans')} icon={BookMarked} label="My Borrowed Books">
                <span className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                  {myLoanCount}
                </span>
              </NavButton>
              <NavButton active={view === 'user-profile'} onClick={() => onNavigate('user-profile')} icon={CreditCard} label="My Library Card" />
            </nav>
          </div>
        )}
      </div>

      {/* Bottom status & sign out */}
      <div className="p-3 m-3 bg-dark-card border border-dark-border rounded-xl text-xs space-y-2.5">
        <div>
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="font-medium text-gray-200">{isAdminArea ? 'Supabase Database' : 'SJP2CD Portal'}</span>
            </div>
            {isAdminArea && <span className="font-mono text-gray-400">{recordCount} rows</span>}
          </div>
          <p className="text-[11px] text-gray-400 leading-tight">
            Connected to live library catalog &amp; real-time circulation database.
          </p>
        </div>

        <button
          type="button"
          onClick={onChangePassword}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-dark-bg hover:bg-dark-hover border border-dark-border text-gray-300 hover:text-strong text-xs font-semibold transition-all cursor-pointer"
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Change Password</span>
        </button>

        <button
          type="button"
          onClick={() => logout()}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-semibold transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  )
}
