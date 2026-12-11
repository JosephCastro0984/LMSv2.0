import { BookMarked, LogOut, Menu, PlusCircle, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLibrary } from '../context/LibraryContext'
import ThemeToggle from './ui/ThemeToggle'

export default function Header({ title, subtitle, area, onMenu, onIssueBook, onNavigate }) {
  const { session, logout } = useAuth()
  const { activeLoanCount } = useLibrary()
  const isAdminArea = area === 'admin'
  const myLoanCount = session.role === 'User' ? activeLoanCount(session.user.id) : 0

  return (
    <header className="h-16 border-b border-dark-border bg-dark-sidebar/50 px-4 md:px-6 flex items-center justify-between shrink-0 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          className="md:hidden p-2 rounded-lg bg-dark-card border border-dark-border text-gray-300 hover:text-strong"
        >
          <Menu className="w-4 h-4" />
        </button>
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-base md:text-lg font-semibold text-strong tracking-tight">{title}</h1>
            <span
              className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border font-semibold ${
                isAdminArea
                  ? 'bg-brand-500/15 text-brand-400 border-brand-500/30'
                  : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
              }`}
            >
              {isAdminArea ? 'Admin Area' : 'User Area'}
            </span>
          </div>
          <p className="text-xs text-gray-400 hidden sm:block">{subtitle}</p>
        </div>
      </div>

      {isAdminArea ? (
        <div className="flex items-center gap-2 md:gap-3">
          <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-mono text-gray-400 bg-dark-card px-2.5 py-1 rounded-lg border border-dark-border">
            <Shield className="w-3.5 h-3.5 text-brand-400" />
            <span>{session.user.email}</span>
          </span>

          <button
            type="button"
            onClick={onIssueBook}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-md shadow-brand-500/20 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Issue Book</span>
          </button>

          <ThemeToggle />
          <button
            type="button"
            onClick={() => logout()}
            title="Sign Out"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2 md:gap-3">
          <button
            type="button"
            onClick={() => onNavigate('user-loans')}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
          >
            <BookMarked className="w-4 h-4" />
            <span>My Loans ({myLoanCount})</span>
          </button>

          <ThemeToggle />
          <button
            type="button"
            onClick={() => logout()}
            title="Sign Out"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      )}
    </header>
  )
}
