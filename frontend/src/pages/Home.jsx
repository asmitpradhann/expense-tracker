import { useEffect, useState } from 'react'
import api from '../api/client'

// Temporary placeholder page: confirms the React app can reach the Django API.
export default function Home() {
  const [status, setStatus] = useState('checking…')

  useEffect(() => {
    api
      .get('/health/')
      .then((res) => setStatus(res.data.status === 'ok' ? 'connected' : 'unexpected response'))
      .catch(() => setStatus('not reachable — is the Django server running?'))
  }, [])

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
        <h1 className="text-2xl font-semibold text-primary-600">Expense Tracker</h1>
        <p className="mt-2 text-sm text-slate-500">Project setup complete (Phase 1).</p>
        <p className="mt-6 text-sm">
          Backend API: <span className="font-medium">{status}</span>
        </p>
      </div>
    </main>
  )
}
