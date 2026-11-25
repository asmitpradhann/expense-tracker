import { useEffect, useState } from 'react'

// yellow bar at the top when the browser has no internet connection
export default function OfflineBanner() {
  const [online, setOnline] = useState(navigator.onLine)

  useEffect(() => {
    const goOnline = () => setOnline(true)
    const goOffline = () => setOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

  if (online) return null
  return (
    <div role="status" className="sticky top-0 z-40 bg-yellow-400 px-4 py-2 text-center text-sm font-medium text-yellow-900">
      You are offline. Changes can&apos;t be saved until your connection is back.
    </div>
  )
}
