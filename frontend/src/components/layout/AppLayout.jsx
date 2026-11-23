import { Outlet } from 'react-router-dom'
import { MobileTabBar, MobileTopBar } from './MobileNav'
import Sidebar from './Sidebar'

/** Shell for all signed-in pages: sidebar on desktop, top bar + bottom tabs on mobile/tablet. */
export default function AppLayout() {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <MobileTopBar />
      <main className="px-4 pt-6 pb-24 sm:px-6 lg:ml-64 lg:px-8 lg:pb-10">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
      <MobileTabBar />
    </div>
  )
}
