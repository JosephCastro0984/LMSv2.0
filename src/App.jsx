import { useAuth } from './context/AuthContext'
import AuthScreen from './components/AuthScreen'
import AppShell from './components/AppShell'

export default function App() {
  const { session, booting } = useAuth()

  if (booting) {
    return <div className="h-full flex items-center justify-center text-xs text-gray-400">Loading…</div>
  }

  return session.isAuthenticated ? <AppShell /> : <AuthScreen />
}
