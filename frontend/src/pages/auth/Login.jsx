import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

// UI only — connected to the API in Phase 3.
export default function Login() {
  return (
    <>
      <h1 className="text-xl font-semibold">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Log in to manage your finances.</p>
      <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
        <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" />
        <Input label="Password" type="password" autoComplete="current-password" />
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-sm text-primary-600 hover:underline">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" className="w-full">
          Log in
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        No account?{' '}
        <Link to="/register" className="font-medium text-primary-600 hover:underline">
          Create one
        </Link>
      </p>
    </>
  )
}
