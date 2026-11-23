import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { authApi } from '../../api/auth'
import { parseApiError } from '../../api/client'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { emailField } from '../../utils/validation'

const schema = z.object({ email: emailField })

export default function ForgotPassword() {
  const [sent, setSent] = useState('')
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async ({ email }) => {
    setError('')
    try {
      const data = await authApi.requestPasswordReset(email)
      setSent(data.detail)
    } catch (err) {
      setError(parseApiError(err).message)
    }
  }

  return (
    <>
      <h1 className="text-xl font-semibold">Reset your password</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Enter your email and we&apos;ll send you a reset link.
      </p>
      {sent ? (
        <div className="mt-6">
          <Alert type="success">{sent}</Alert>
        </div>
      ) : (
        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Alert>{error}</Alert>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" className="w-full" loading={isSubmitting}>
            Send reset link
          </Button>
        </form>
      )}
      <p className="mt-6 text-center text-sm">
        <Link to="/login" className="font-medium text-primary-600 hover:underline">
          Back to log in
        </Link>
      </p>
    </>
  )
}
