import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

// UI only — connected to the API in Phase 3.
export default function Register() {
  return (
    <>
      <h1 className="text-xl font-semibold">Create your account</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Start tracking your money in minutes.</p>
      <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
        <Input label="Full name" autoComplete="name" />
        <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" />
        <Input label="Password" type="password" autoComplete="new-password" />
        <Input label="Confirm password" type="password" autoComplete="new-password" />
        <Button type="submit" className="w-full">
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-primary-600 hover:underline">
          Log in
        </Link>
      </p>
    </>
  )
}
