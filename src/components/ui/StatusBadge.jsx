import { statusBadgeClass } from '../../lib/constants'

export default function StatusBadge({ status }) {
  return (
    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${statusBadgeClass(status)}`}>{status}</span>
  )
}
