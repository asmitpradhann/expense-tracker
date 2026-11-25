import { Outlet } from 'react-router-dom'
import OfflineBanner from '../OfflineBanner'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'

// layout for login / register / password pages
export default function AuthLayout() {
  return (
    <>
      <OfflineBanner />
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <div className="mb-4 text-blue-600 dark:text-blue-400">
          <Logo />
        </div>
        <div className="w-full max-w-sm rounded border border-gray-300 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
          <Outlet />
        </div>
        <ThemeToggle className="mt-4 text-gray-500" />
      </div>
    </>
  )
}
