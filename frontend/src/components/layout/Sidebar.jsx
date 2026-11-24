import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import { navItems } from './navItems'

// sidebar for desktop screens (hidden on small screens, MobileNav is used there)
export default function Sidebar() {
  const { user, logout } = useAuth()

  return (
    <aside className="fixed inset-y-0 left-0 hidden w-56 flex-col bg-gray-800 text-gray-200 lg:flex">
      <div className="border-b border-gray-700 p-4 text-white">
        <Logo />
      </div>

      <nav className="flex-1 py-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              'block px-4 py-2 ' + (isActive ? 'bg-blue-600 text-white' : 'hover:bg-gray-700')
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-gray-700 p-4 text-sm">
        <p className="truncate text-white">{user?.full_name || 'My account'}</p>
        <p className="truncate text-gray-400">{user?.email}</p>
        <div className="mt-3 flex items-center justify-between">
          <button onClick={logout} className="rounded bg-gray-700 px-3 py-1 hover:bg-red-600">
            Logout
          </button>
          <ThemeToggle className="text-gray-300" />
        </div>
      </div>
    </aside>
  )
}
