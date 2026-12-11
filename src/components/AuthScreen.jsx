import { useEffect, useState } from 'react'
import { Database, GraduationCap, Lock, Mail, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { DEPARTMENTS, EMAIL_DOMAIN, EMAIL_PATTERN } from '../lib/constants'
import { inputClass } from './ui/styles'
import PasswordInput from './ui/PasswordInput'
import ThemeToggle from './ui/ThemeToggle'

const TAB_ACTIVE = 'py-2 rounded-lg text-xs font-semibold bg-brand-600 text-white shadow-sm transition-all cursor-pointer'
const TAB_IDLE = 'py-2 rounded-lg text-xs font-semibold text-gray-400 hover:text-gray-200 transition-all cursor-pointer'

export default function AuthScreen() {
  const { login, register, loginRoleHint } = useAuth()
  const showToast = useToast()

  const [tab, setTab] = useState('login')
  const [role, setRole] = useState(loginRoleHint)
  const [busy, setBusy] = useState(false)

  // Sign-in form
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  // Register form
  const emptyReg = { name: '', email: '', role: 'Student', password: '', department: DEPARTMENTS[0] }
  const [reg, setReg] = useState(emptyReg)

  useEffect(() => {
    setRole(loginRoleHint)
    setTab('login')
  }, [loginRoleHint])

  const isAdmin = role === 'admin'

  function chooseRole(next) {
    setRole(next)
    setError('')
  }

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const result = await login(identifier, password, role)
      if (result.error) setError(result.error)
      else setPassword('')
    } catch (err) {
      console.error('Login error:', err)
      setError('Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function handleRegister(e) {
    e.preventDefault()
    const email = reg.email.trim().toLowerCase()
    const name = reg.name.trim()

    if (!name || !email || !reg.password) {
      showToast('Please complete all required fields.', 'error')
      return
    }
    if (!email.endsWith(EMAIL_DOMAIN)) {
      showToast('Please use your institutional email.', 'error')
      return
    }
    if (reg.password.length < 6) {
      showToast('Password must contain at least 6 characters.', 'error')
      return
    }

    setBusy(true)
    try {
      const result = await register({
        name,
        email,
        role: reg.role,
        department: reg.role === 'Student' ? reg.department : '',
        password: reg.password,
      })
      if (result.error) {
        showToast(result.error, 'error')
      } else if (result.status === 'confirm') {
        setReg(emptyReg)
        setTab('login')
        showToast('Account created! Please verify your email before signing in.', 'success')
      }
      // status 'signedin': the app opens automatically
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-40 bg-dark-bg overflow-y-auto flex items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md bg-dark-card border border-dark-border rounded-2xl shadow-2xl overflow-hidden my-auto">
        {/* Card header */}
        <div className="p-6 bg-dark-sidebar border-b border-dark-border text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-400 flex items-center justify-center text-white shadow-lg shadow-brand-500/30 mx-auto">
            <Database className="w-6 h-6" />
          </div>
          <div className="flex items-center justify-center gap-2 pt-1">
            <h1 className="text-xl font-bold text-strong tracking-tight">LibTrack Portal</h1>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-400 border border-brand-500/30 font-semibold">
              v2.0
            </span>
          </div>
          <p className="text-xs text-gray-400">St. John Paul II College of Davao • Library Management System</p>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-5">
          <div className="p-1 bg-dark-bg border border-dark-border rounded-xl grid grid-cols-2 gap-1">
            <button type="button" onClick={() => setTab('login')} className={tab === 'login' ? TAB_ACTIVE : TAB_IDLE}>
              Sign In
            </button>
            <button type="button" onClick={() => setTab('register')} className={tab === 'register' ? TAB_ACTIVE : TAB_IDLE}>
              Create Patron Account
            </button>
          </div>
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="p-6 space-y-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-1.5">
                Select Portal Role
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => chooseRole('user')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    !isAdmin
                      ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                      : 'border-dark-border bg-dark-bg text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>User / Patron</span>
                </button>
                <button
                  type="button"
                  onClick={() => chooseRole('admin')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    isAdmin
                      ? 'border-brand-500/50 bg-brand-500/15 text-brand-300'
                      : 'border-dark-border bg-dark-bg text-gray-400 hover:text-gray-200'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Administrator</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">
                {isAdmin ? 'Administrator Email' : 'Institutional Email'}
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-3 text-gray-500" />
                <input
                  type="email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  autoComplete="username"
                  placeholder={isAdmin ? 'admin@sjp2cd.edu.ph' : 'alex.j@sjp2cd.edu.ph'}
                  className="w-full bg-dark-input border border-dark-border rounded-lg pl-9 pr-3 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Password</label>
              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                leftIcon={<Lock className="w-4 h-4" />}
              />
            </div>

            {error && (
              <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">{error}</div>
            )}

            <button
              type="submit"
              disabled={busy}
              className={`w-full py-2.5 rounded-lg text-white text-xs font-semibold shadow-lg transition-all cursor-pointer disabled:opacity-60 ${
                isAdmin
                  ? 'bg-brand-600 hover:bg-brand-500 shadow-brand-500/20'
                  : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20'
              }`}
            >
              {busy ? 'Signing in…' : isAdmin ? 'Sign In to Admin Area' : 'Sign In to User Area'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="p-6 space-y-4">
            <div className="rounded-lg border border-dark-border bg-dark-input p-3">
              <p className="text-[11px] font-semibold text-gray-200 mb-1.5">How to create your account</p>
              <ol className="list-decimal list-inside space-y-1 text-[10px] text-gray-400">
                <li>Enter your full name.</li>
                <li>
                  Use your school email ending in <span className="font-mono text-sky-400">{EMAIL_DOMAIN}</span>.
                </li>
                <li>Choose your role. Students also pick a department.</li>
                <li>Create a password with at least 6 characters.</li>
                <li>
                  Click <span className="font-semibold text-gray-300">Register &amp; Sign In</span>.
                </li>
              </ol>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Full Name</label>
              <input
                type="text"
                value={reg.name}
                onChange={(e) => setReg({ ...reg, name: e.target.value })}
                required
                placeholder="e.g. Maria Clara"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">Institutional Email</label>
              <input
                type="email"
                value={reg.email}
                onChange={(e) => setReg({ ...reg, email: e.target.value })}
                required
                pattern={EMAIL_PATTERN}
                title={`Please use a valid ${EMAIL_DOMAIN} email address`}
                placeholder="maria.c@sjp2cd.edu.ph"
                className={inputClass}
              />
              <p className="text-[10px] text-gray-400 mt-1">
                Must use an <span className="font-mono text-sky-400">{EMAIL_DOMAIN}</span> address
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Role</label>
                <select
                  value={reg.role}
                  onChange={(e) => setReg({ ...reg, role: e.target.value })}
                  className={inputClass}
                >
                  <option value="Student">Student</option>
                  <option value="Faculty">Faculty</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Create Password</label>
                <input
                  type="password"
                  value={reg.password}
                  onChange={(e) => setReg({ ...reg, password: e.target.value })}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Min. 6 chars"
                  className={inputClass}
                />
              </div>
            </div>

            {reg.role === 'Student' && (
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">Department</label>
                <select
                  value={reg.department}
                  onChange={(e) => setReg({ ...reg, department: e.target.value })}
                  className={inputClass}
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-lg shadow-brand-500/20 transition-all cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Creating account…' : 'Register & Sign In'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
