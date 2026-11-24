export function formatMoney(amount, currency = 'USD') {
  const number = Number(amount) || 0
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(number)
  } catch {
    // unknown currency code
    return `${currency} ${number.toFixed(2)}`
  }
}

// "2026-11-24" -> "24 Nov 2026"
export function formatDate(isoDate) {
  if (!isoDate) return ''
  const [y, m, d] = isoDate.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

// today's date as "YYYY-MM-DD" in the user's local time
export function todayISO() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

// current month as "YYYY-MM"
export function currentMonth() {
  return todayISO().slice(0, 7)
}

// shiftMonth("2026-01", -1) -> "2025-12"
export function shiftMonth(month, amount) {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, m - 1 + amount, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

// "2026-11" -> "November 2026"
export function formatMonth(month) {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}
