import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { parseApiError } from '../../api/client'
import { EXPENSE_CATEGORIES } from '../../utils/constants'
import { formatMonth } from '../../utils/format'
import { applyFieldErrors } from '../../utils/validation'
import Alert from '../ui/Alert'
import Button from '../ui/Button'
import { Input, Select } from '../ui/Input'

const schema = z.object({
  category: z.string(),
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine((v) => !isNaN(Number(v)) && Number(v) > 0, 'Amount must be greater than 0'),
})

// add / edit a budget. `usedCategories` = categories that already have a budget this month
export default function BudgetForm({ month, budget, usedCategories, onSave, onCancel }) {
  const [error, setError] = useState('')
  const {
    register,
    handleSubmit,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { category: budget?.category ?? '', amount: budget?.amount ?? '' },
  })

  // hide categories that already have a budget (except the one being edited)
  const options = [{ value: '', label: 'Overall (all expenses)' }, ...EXPENSE_CATEGORIES].filter(
    (o) => o.value === budget?.category || !usedCategories.includes(o.value),
  )

  const onSubmit = async (values) => {
    setError('')
    try {
      await onSave({ ...values, month })
    } catch (err) {
      const { message, fields } = parseApiError(err)
      applyFieldErrors(setFieldError, fields)
      setError(message ?? '')
    }
  }

  if (options.length === 0) {
    return <p>All categories already have a budget for {formatMonth(month)}.</p>
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
      <p className="text-sm text-gray-600 dark:text-gray-400">Month: {formatMonth(month)}</p>
      <Alert>{error}</Alert>
      <Select label="Category" options={options} error={errors.category?.message} {...register('category')} />
      <Input
        label="Budget amount"
        type="number"
        step="0.01"
        min="0.01"
        inputMode="decimal"
        error={errors.amount?.message}
        {...register('amount')}
      />
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {budget ? 'Save Changes' : 'Add Budget'}
        </Button>
      </div>
    </form>
  )
}
