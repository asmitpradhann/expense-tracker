import { ArrowDownCircle, ArrowUpCircle, BarChart3, LayoutDashboard, PiggyBank, Settings } from 'lucide-react'

// Single source of truth for navigation (sidebar + mobile tab bar).
export const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/income', label: 'Income', icon: ArrowDownCircle },
  { to: '/expenses', label: 'Expenses', icon: ArrowUpCircle },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
]
