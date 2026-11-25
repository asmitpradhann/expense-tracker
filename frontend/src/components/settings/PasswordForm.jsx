import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'
import { authApi } from '../../api/auth'
import { parseApiError } from '../../api/client'
import { tokens } from '../../api/tokens'
import { applyFieldErrors, newPasswordField } from '../../utils/validation'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Card from '../ui/Card'
import { Input } from '../ui/Input'

const schema = z
  .object({
    current_password: z.string().min(1, 'Enter your current password'),
    new_password: newPasswordField,
    confirm: z.string(),
  })
  .refine((d) => d.new_password === d.confirm, { message: 'Passwords do not match', path: ['confirm'] })
  .refine((d) => d.new_password !== d.current_password, {
    message: 'New password must be different from the current one',
    path: ['new_password'],
  })

export default function PasswordForm() {
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) })

  const onSubmit = async ({ current_password, new_password }) => {
    setError('')
    try {
      const data = await authApi.changePassword({ current_password, new_password })
      // old tokens were cancelled on the server, so keep using the new ones
      tokens.setAccess(data.access)
      tokens.setRefresh(data.refresh)
      reset()
      toast.success('Password changed. Other devices have been logged out.')
    } catch (err) {
      const { message, fields } = parseApiError(err)
      applyFieldErrors(setFieldError, fields)
      setError(message ?? '')
    }
  }

  return (
    <Card title="Change Password">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-md space-y-3">
        <Alert>{error}</Alert>
        <Input
          label="Current password"
          type="password"
          autoComplete="current-password"
          error={errors.current_password?.message}
          {...register('current_password')}
        />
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
        <p className="text-xs text-gray-500">At least 8 characters, not only numbers. You will stay logged in here.</p>
        <Button type="submit" loading={isSubmitting}>
          Change Password
        </Button>
      </form>
    </Card>
  )
}
