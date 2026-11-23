import clsx from 'clsx'
import { LogOut } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import { navItems } from './navItems'

/** Top bar shown below lg: logo, theme toggle and logout. */
export function MobileTopBar() {
  const { logout } = useAuth()
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-900/90">
      <Logo />
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <button
          onClick={logout}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-red-600 dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label="Log out"
        >
          <LogOut className="size-5" />
        </button>
      </div>
    </header>
  )
}

/** Bottom tab bar shown below lg. */
export function MobileTabBar() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden dark:border-slate-800 dark:bg-slate-900"
      aria-label="Main"
    >
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            clsx(
              'flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium sm:text-xs',
              isActive ? 'text-primary-600 dark:text-primary-500' : 'text-slate-500 dark:text-slate-400',
            )
          }
        >
          <Icon className="size-5" />
          <span className="truncate">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
