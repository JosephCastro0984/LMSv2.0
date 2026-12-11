import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLibrary } from '../context/LibraryContext'
import Sidebar from './Sidebar'
import Header from './Header'
import ChangePasswordModal from './ChangePasswordModal'
import Dashboard from '../features/admin/Dashboard'
import BooksView from '../features/admin/BooksView'
import MembersView from '../features/admin/MembersView'
import CirculationView from '../features/admin/CirculationView'
import IssueBookModal from '../features/admin/IssueBookModal'
import BrowseView from '../features/user/BrowseView'
import MyLoansView from '../features/user/MyLoansView'
import ProfileView from '../features/user/ProfileView'

const VIEW_META = {
  dashboard: {
    title: 'System Dashboard',
    subtitle: 'Overview metrics, inventory analytics, and active loan streams',
  },
  books: {
    title: 'Books Catalog',
    subtitle: 'Manage inventory, total copies, and real-time availability',
  },
  members: {
    title: 'Members Directory',
    subtitle: 'Registered students, faculty, researchers, and active checkout limits',
  },
  circulation: {
    title: 'Circulation & Loans',
    subtitle: 'Reservations, checkouts, due dates, and return processing',
  },
  'user-browse': {
    title: 'Browse Library Catalog',
    subtitle: 'Search the catalog and reserve the books you need',
  },
  'user-loans': {
    title: 'My Borrowed Books',
    subtitle: 'Track your reservations, borrowed books, and due dates',
  },
  'user-profile': {
    title: 'My Library Card',
    subtitle: 'Institutional library pass and borrowing privileges',
  },
}

export default function AppShell() {
  const { session } = useAuth()
  const { loading, loadError, reload } = useLibrary()

  const area = session.role === 'Admin' ? 'admin' : 'user'
  const [view, setView] = useState(area === 'admin' ? 'dashboard' : 'user-browse')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [issueModal, setIssueModal] = useState(null) // null or { bookId }
  const [passwordOpen, setPasswordOpen] = useState(false)

  const navigate = (next) => {
    setView(next)
    setSidebarOpen(false)
  }

  const meta = VIEW_META[view]

  function renderView() {
    switch (view) {
      case 'dashboard':
        return <Dashboard />
      case 'books':
        return <BooksView onQuickIssue={(bookId) => setIssueModal({ bookId })} />
      case 'members':
        return <MembersView />
      case 'circulation':
        return <CirculationView />
      case 'user-browse':
        return <BrowseView />
      case 'user-loans':
        return <MyLoansView onNavigate={navigate} />
      case 'user-profile':
        return <ProfileView />
      default:
        return null
    }
  }

  return (
    <div className="flex h-full w-full overflow-hidden">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
        />
      )}

      <Sidebar
        area={area}
        view={view}
        onNavigate={navigate}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onChangePassword={() => setPasswordOpen(true)}
      />

      <main className="flex-1 flex flex-col overflow-hidden bg-dark-bg">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          area={area}
          onMenu={() => setSidebarOpen(true)}
          onIssueBook={() => setIssueModal({ bookId: null })}
          onNavigate={navigate}
        />

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loadError ? (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center justify-between gap-3">
              <span>Could not load library data: {loadError}</span>
              <button
                type="button"
                onClick={() => reload().catch(() => {})}
                className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 font-semibold"
              >
                Retry
              </button>
            </div>
          ) : loading ? (
            <div className="text-center text-xs text-gray-400 py-16">Loading library data…</div>
          ) : (
            renderView()
          )}
        </div>
      </main>

      {issueModal && <IssueBookModal initialBookId={issueModal.bookId} onClose={() => setIssueModal(null)} />}
      {passwordOpen && <ChangePasswordModal onClose={() => setPasswordOpen(false)} />}
    </div>
  )
}
