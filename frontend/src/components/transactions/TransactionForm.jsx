import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { parseApiError } from '../../api/client'
import { PAYMENT_METHODS } from '../../utils/constants'
import { todayISO } from '../../utils/format'
import { amountField, applyFieldErrors, EARLIEST_DATE } from '../../utils/validation'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import { Input, Select } from '../ui/Input'

function makeSchema(config) {
  const fields = {
    [config.typeField]: z.string().min(1, `Please choose a ${config.typeLabel.toLowerCase()}`),
    amount: amountField,
    date: z
      .string()
      .min(1, 'Date is required')
      .refine((v) => v <= todayISO(), 'Date cannot be in the future')
      .refine((v) => v >= EARLIEST_DATE, 'Date must be in the year 2000 or later'),
    description: z.string().max(255, 'Max 255 characters'),
  }
  if (config.showPaymentMethod) fields.payment_method = z.string().min(1, 'Please choose a payment method')
  return z.object(fields)
}

// add / edit form for an income or an expense. `item` is null when adding.
export default function TransactionForm({ config, item, onSave, onCancel }) {
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(makeSchema(config)),
    defaultValues: {
      [config.typeField]: item?.[config.typeField] ?? '',
      amount: item?.amount ?? '',
      date: item?.date ?? todayISO(),
      description: item?.description ?? '',
      payment_method: item?.payment_method ?? 'cash',
    },
  })

  const onSubmit = async (values) => {
    setError('')
    try {
      await onSave(values)
    } catch (err) {
      const { message, fields } = parseApiError(err)
      applyFieldErrors(setFieldError, fields)
      setError(message ?? '')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
      <Alert>{error}</Alert>
      <Select
        label={config.typeLabel}
        options={[{ value: '', label: '-- Select --' }, ...config.typeOptions]}
        error={errors[config.typeField]?.message}
        {...register(config.typeField)}
      />
      <Input
        label="Amount"
        type="number"
        step="0.01"
        min="0.01"
        inputMode="decimal"
        error={errors.amount?.message}
        {...register('amount')}
      />
      <Input label="Date" type="date" min={EARLIEST_DATE} max={todayISO()} error={errors.date?.message} {...register('date')} />
      {config.showPaymentMethod && (
        <Select
          label="Payment Method"
          options={PAYMENT_METHODS}
          error={errors.payment_method?.message}
          {...register('payment_method')}
        />
      )}
      <Input
        label="Description (optional)"
        placeholder="e.g. Lunch with friends"
        maxLength={255}
        error={errors.description?.message}
        {...register('description')}
      />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {item ? 'Save Changes' : 'Add'}
        </Button>
      </div>
    </form>
  )
}
