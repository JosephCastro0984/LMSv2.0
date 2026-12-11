import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { isDuplicateEmailError } from '../lib/errors'
import { useToast } from './ToastContext'

const AuthContext = createContext(null)

const EMPTY_SESSION = { isAuthenticated: false, role: null, user: null }

async function findAdmin(authUserId) {
  return supabase.from('admins').select('*').eq('auth_user_id', authUserId).maybeSingle()
}

async function findMember(authUserId) {
  return supabase.from('members').select('*').eq('auth_user_id', authUserId).maybeSingle()
}

export function AuthProvider({ children }) {
  const showToast = useToast()
  const [session, setSession] = useState(EMPTY_SESSION)
  const [booting, setBooting] = useState(true)
  // Which role the sign-in form should preselect (used after "switch area")
  const [loginRoleHint, setLoginRoleHint] = useState('user')

  // ---- Restore an existing Supabase session when the page loads ----
  useEffect(() => {
    let cancelled = false

    async function restore() {
      try {
        const { data } = await supabase.auth.getSession()
        const authUser = data.session?.user
        if (authUser) {
          const { data: admin } = await findAdmin(authUser.id)
          if (admin) {
            if (!cancelled) {
              setSession({ isAuthenticated: true, role: 'Admin', user: { ...admin, email: admin.email || authUser.email } })
            }
          } else {
            const { data: member } = await findMember(authUser.id)
            if (member) {
              if (!cancelled) setSession({ isAuthenticated: true, role: 'User', user: member })
            } else {
              await supabase.auth.signOut()
            }
          }
        }
      } catch (err) {
        console.error('Session restore failed:', err)
      } finally {
        if (!cancelled) setBooting(false)
      }
    }
    restore()

    // If Supabase ends the session (expired token, signed out in another tab), return to the login screen
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') setSession(EMPTY_SESSION)
    })

    return () => {
      cancelled = true
      listener.subscription.unsubscribe()
    }
  }, [])

  // ---- Sign in ----
  const login = useCallback(async (identifier, password, role) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: identifier.trim().toLowerCase(),
      password,
    })
    if (error) return { error: 'Invalid email or password.' }

    const authUser = data.user

    if (role === 'admin') {
      const { data: admin, error: adminError } = await findAdmin(authUser.id)
      if (adminError || !admin) {
        await supabase.auth.signOut()
        return { error: adminError ? 'Database error: ' + adminError.message : 'Administrator record not found.' }
      }
      setSession({ isAuthenticated: true, role: 'Admin', user: { ...admin, email: admin.email || authUser.email } })
      showToast(`Welcome back, ${admin.full_name || 'Administrator'}!`, 'success')
      return { ok: true }
    }

    const { data: member, error: memberError } = await findMember(authUser.id)
    if (memberError || !member) {
      await supabase.auth.signOut()
      return { error: 'Member profile not found. Please register first.' }
    }
    setSession({ isAuthenticated: true, role: 'User', user: member })
    showToast(`Signed in as ${member.name} (${member.role})`, 'success')
    return { ok: true }
  }, [showToast])

  // ---- Public patron registration ----
  const register = useCallback(async ({ name, email, role, department, password }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, role, department } },
    })

    if (error) {
      if (isDuplicateEmailError(error)) return { error: 'This email is already registered. Please sign in instead.' }
      return { error: 'Registration failed: ' + error.message }
    }

    // With email confirmation on, Supabase does NOT return an error for an existing email
    // (to prevent email enumeration). It returns a fake user with an empty identities array.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { error: 'This email is already registered. Please sign in instead.' }
    }

    // Email confirmation is on: the person must verify before signing in
    if (!data.session) return { status: 'confirm' }

    // The database trigger creates the members row automatically
    const { data: member, error: memberError } = await findMember(data.user.id)
    if (memberError || !member) {
      return { error: 'Account created, but the member profile was not found. Please try signing in.' }
    }
    setSession({ isAuthenticated: true, role: 'User', user: member })
    showToast(`Account created! Welcome, ${member.name}.`, 'success')
    return { status: 'signedin' }
  }, [showToast])

  // ---- Sign out ----
  const logout = useCallback(async ({ silent = false } = {}) => {
    try {
      await supabase.auth.signOut()
    } catch (err) {
      console.error('Sign out error:', err)
    }
    setSession(EMPTY_SESSION)
    if (!silent) showToast('You have been signed out.', 'info')
  }, [showToast])

  // Admin and patron areas use different accounts, so switching signs out and preselects the other role
  const switchPortal = useCallback(async (targetRole) => {
    await logout({ silent: true })
    setLoginRoleHint(targetRole)
    showToast(
      targetRole === 'admin'
        ? 'Please sign in with Administrator credentials to access Admin Area.'
        : 'Please sign in with a patron account to use the User Area.',
      'warning'
    )
  }, [logout, showToast])

  // ---- Change password (re-checks the current one first) ----
  const changePassword = useCallback(async (currentPassword, newPassword) => {
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: session.user.email,
      password: currentPassword,
    })
    if (verifyError) return { error: 'Current password is incorrect.' }

    const { error: updateError } = await supabase.auth.updateUser({ password: newPassword })
    if (updateError) return { error: 'Failed to update password: ' + updateError.message }
    return { ok: true }
  }, [session.user])

  const value = { session, booting, loginRoleHint, login, register, logout, switchPortal, changePassword }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
