import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <p className="text-sm font-semibold text-primary-600">404</p>
      <h1 className="mt-2 text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">The page you are looking for does not exist.</p>
      <Link to="/dashboard" className="mt-6 text-sm font-medium text-primary-600 hover:underline">
        Back to dashboard
      </Link>
    </main>
  )
}
