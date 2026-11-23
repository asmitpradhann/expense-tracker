import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { authApi } from '../../api/auth'
import { parseApiError } from '../../api/client'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { applyFieldErrors, newPasswordField } from '../../utils/validation'

const schema = z
  .object({ new_password: newPasswordField, confirm: z.string() })
  .refine((d) => d.new_password === d.confirm, { message: 'Passwords do not match', path: ['confirm'] })

/** Opened from the emailed link: /reset-password/:uid/:token */
export default function ResetPassword() {
  const { uid, token } = useParams()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async ({ new_password }) => {
    setError('')
    try {
      const data = await authApi.confirmPasswordReset({ uid, token, new_password })
      toast.success(data.detail)
      navigate('/login', { replace: true })
    } catch (err) {
      const { message, fields } = parseApiError(err)
      const { token: tokenError, ...rest } = fields
      applyFieldErrors(setFieldError, rest)
      setError(tokenError ?? message ?? '')
    }
  }

  return (
    <>
      <h1 className="text-xl font-semibold">Choose a new password</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Pick something strong that you don&apos;t use elsewhere.</p>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        {error && (
          <Alert>
            {error}{' '}
            <Link to="/forgot-password" className="font-medium underline">
              Request a new link
            </Link>
          </Alert>
        )}
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.new_password?.message}
          {...register('new_password')}
        />
        <Input
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          error={errors.confirm?.message}
          {...register('confirm')}
        />
        <Button type="submit" className="w-full" loading={isSubmitting}>
          Reset password
        </Button>
      </form>
    </>
  )
}
