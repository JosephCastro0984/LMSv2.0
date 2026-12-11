export const MAX_USER_LOANS = 5
export const MAX_USER_RESERVATIONS = 2 // keep in sync with v_max_reserved in reserve_book()

export const EMAIL_DOMAIN = '@sjp2cd.edu.ph'
export const EMAIL_PATTERN = '^[a-zA-Z0-9._%+\\-]+@sjp2cd\\.edu\\.ph$'

export const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Engineering',
  'Business Administration',
  'Education',
  'Nursing',
  'Arts and Sciences',
]

// Statuses that still hold a copy (Returned and Expired do not)
export const ACTIVE_STATUSES = ['Reserved', 'Issued', 'Overdue']
export const isActiveStatus = (status) => ACTIVE_STATUSES.includes(status)

// Shared badge colours for every loan table
export function statusBadgeClass(status) {
  switch (status) {
    case 'Issued':
      return 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
    case 'Overdue':
      return 'bg-rose-500/10 border border-rose-500/20 text-rose-400'
    case 'Reserved':
      return 'bg-amber-500/10 border border-amber-500/20 text-amber-400'
    default:
      return 'bg-gray-500/10 border border-gray-500/20 text-gray-400'
  }
}
