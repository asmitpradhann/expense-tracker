import { Link } from 'react-router-dom'
import Button from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

// UI only — connected to the API in Phase 3.
export default function ForgotPassword() {
  return (
    <>
      <h1 className="text-xl font-semibold">Reset your password</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Enter your email and we&apos;ll send you a reset link.
      </p>
      <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
        <Input label="Email" type="email" autoComplete="email" placeholder="you@example.com" />
        <Button type="submit" className="w-full">
          Send reset link
        </Button>
      </form>
      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="font-medium text-primary-600 hover:underline">
          Back to log in
        </Link>
      </p>
    </>
  )
}
