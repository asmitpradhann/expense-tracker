import { useTheme } from '../../context/ThemeContext'

// Colors checked for color-blind readers and contrast (light on white, dark on gray-800).
// Income = blue, Expenses = orange, Savings = violet in every chart.
const light = {
  income: '#2a78d6',
  expenses: '#eb6834',
  savings: '#6250d6',
  grid: '#e5e7eb',
  axis: '#4b5563',
  surface: '#ffffff',
}

const dark = {
  income: '#3987e5',
  expenses: '#d95926',
  savings: '#9085e9',
  grid: '#374151',
  axis: '#9ca3af',
  surface: '#1f2937',
}

export function useChartColors() {
  const { theme } = useTheme()
  return theme === 'dark' ? dark : light
}

// short axis labels: 1200 -> 1.2k
export function shortNumber(value) {
  const n = Number(value)
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M'
  if (Math.abs(n) >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k'
  return String(n)
}
