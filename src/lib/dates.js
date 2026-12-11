// Dates as YYYY-MM-DD in the user's LOCAL time zone (toISOString would use UTC)
export function toLocalISODate(date = new Date()) {
  const offsetMs = date.getTimezoneOffset() * 60000
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 10)
}

export function addDaysISO(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return toLocalISODate(d)
}
