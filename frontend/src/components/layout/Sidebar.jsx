import clsx from 'clsx'
import { LogOut } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import { navItems } from './navItems'

/** Desktop sidebar (≥ lg). Hidden on smaller screens, where MobileNav is used. */
export default function Sidebar() {
  const { user, logout } = useAuth()
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200 bg-white px-4 py-5 lg:flex dark:border-slate-800 dark:bg-slate-900">
      <div className="px-2">
        <Logo />
      </div>

      <nav className="mt-8 flex-1 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-700/20 dark:text-primary-500'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800',
              )
            }
          >
            <Icon className="size-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 px-2 pt-4 dark:border-slate-800">
        <p className="truncate text-sm font-medium">{user?.full_name || 'My account'}</p>
        <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
      </div>
      <div className="mt-3 flex items-center justify-between px-2">
        <button
          onClick={logout}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-red-600 dark:text-slate-400"
        >
          <LogOut className="size-4" />
          Log out
        </button>
        <ThemeToggle />
      </div>
    </aside>
  )
}
