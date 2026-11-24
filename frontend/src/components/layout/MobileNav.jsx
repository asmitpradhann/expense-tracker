import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import { navItems } from './navItems'

// top bar with a menu button, only shown on small screens
export default function MobileNav() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth()

  return (
    <header className="sticky top-0 z-30 bg-gray-800 text-gray-200 lg:hidden">
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <Logo />
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded border border-gray-600 px-3 py-1 text-sm"
          aria-expanded={menuOpen}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {menuOpen && (
        <nav className="border-t border-gray-700 pb-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                'block px-4 py-2 ' + (isActive ? 'bg-blue-600 text-white' : 'hover:bg-gray-700')
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="mt-2 flex items-center justify-between border-t border-gray-700 px-4 pt-3 text-sm">
            <span className="truncate text-gray-400">{user?.email}</span>
            <div className="flex items-center gap-3">
              <ThemeToggle className="text-gray-300" />
              <button onClick={logout} className="rounded bg-gray-700 px-3 py-1 hover:bg-red-600">
                Logout
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  )
}
