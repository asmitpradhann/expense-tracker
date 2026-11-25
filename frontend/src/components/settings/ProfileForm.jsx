import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { z } from 'zod'
import { authApi } from '../../api/auth'
import { parseApiError } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { formatMoney } from '../../utils/format'
import { applyFieldErrors } from '../../utils/validation'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import Card from '../ui/Card'
import { Input, Select } from '../ui/Input'

const schema = z.object({
  full_name: z.string().trim().min(1, 'Name is required').max(150),
  currency: z.string().min(1, 'Please choose a currency'),
})

export default function ProfileForm() {
  const { user, setUser } = useAuth()
  const [currencies, setCurrencies] = useState([])
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError: setFieldError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { full_name: user.full_name, currency: user.currency },
  })

  useEffect(() => {
    authApi
      .currencies()
      .then(setCurrencies)
      .catch(() => setCurrencies([{ code: user.currency, name: user.currency }]))
  }, [user.currency])

  const onSubmit = async (values) => {
    setError('')
    try {
      const updated = await authApi.updateMe(values)
      setUser(updated) // every page reads the currency from here, so it changes everywhere
      reset({ full_name: updated.full_name, currency: updated.currency })
      toast.success('Profile saved')
    } catch (err) {
      const { message, fields } = parseApiError(err)
      applyFieldErrors(setFieldError, fields)
      setError(message ?? '')
    }
  }

  const options = currencies.map((c) => ({ value: c.code, label: `${c.code} - ${c.name}` }))

  return (
    <Card title="Profile">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-md space-y-3">
        <Alert>{error}</Alert>
        <Input label="Full name" autoComplete="name" error={errors.full_name?.message} {...register('full_name')} />
        <Input label="Email" value={user.email} disabled readOnly className="bg-gray-100 dark:bg-gray-700" />
        <p className="-mt-2 text-xs text-gray-500">Email cannot be changed.</p>
        {/* wait for the list so the select shows the saved currency */}
        {options.length > 0 && (
          <Select label="Currency" options={options} error={errors.currency?.message} {...register('currency')} />
        )}
        <p className="text-sm text-gray-500">Example: {formatMoney(1234.5, watch('currency') || user.currency)}</p>
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
          Save Profile
        </Button>
      </form>
    </Card>
  )
}
