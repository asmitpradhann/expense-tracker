import { Outlet, useLocation } from 'react-router-dom'
import ErrorBoundary from '../ErrorBoundary'
import OfflineBanner from '../OfflineBanner'
import MobileNav from './MobileNav'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const location = useLocation()
  return (
    <div className="min-h-screen">
      <OfflineBanner />
      <Sidebar />
      <MobileNav />
      <main className="p-4 lg:ml-56 lg:p-6">
        <div className="mx-auto max-w-6xl">
          {/* key = the page, so moving to another page clears a previous crash */}
          <ErrorBoundary key={location.pathname}>
            <Outlet />
          </ErrorBoundary>
        </div>
      </main>
    </div>
  )
}
