// True when an error means "this email is already used"
// (Supabase Auth, a Postgres unique violation, or the create-member function)
export function isDuplicateEmailError(err) {
  const msg = String((err && err.message) || err || '').toLowerCase()
  return (
    (err && err.code === '23505') ||
    (err && err.code === 'user_already_exists') ||
    (err && err.code === 'email_exists') ||
    msg.includes('already registered') ||
    msg.includes('already been registered') ||
    msg.includes('already exists') ||
    msg.includes('duplicate key')
  )
}
