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

// collapsed by default: click the title to open the form
export default function PasswordForm() {
  const [open, setOpen] = useState(false)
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
      setOpen(false)
      toast.success('Password changed. Other devices have been logged out.')
    } catch (err) {
      const { message, fields } = parseApiError(err)
      applyFieldErrors(setFieldError, fields)
      setError(message ?? '')
    }
  }

  const close = () => {
    reset()
    setError('')
    setOpen(false)
  }

  return (
    <div className="rounded border border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-800">
      <button
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        className="flex w-full items-center justify-between p-4 text-left"
        aria-expanded={open}
        aria-controls="change-password-form"
      >
        <span className="text-lg font-semibold">Change Password</span>
        <span className="text-sm text-gray-500">{open ? '▾ Hide' : '▸ Show'}</span>
      </button>

      {open && (
        <form
          id="change-password-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="max-w-md space-y-3 border-t border-gray-200 p-4 dark:border-gray-700"
        >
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
          <p className="text-xs text-gray-500">
            At least 8 characters, not only numbers. You will stay logged in here.
          </p>
          <div className="flex gap-2">
            <Button type="submit" loading={isSubmitting}>
              Change Password
            </Button>
            <Button type="button" variant="secondary" onClick={close}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
