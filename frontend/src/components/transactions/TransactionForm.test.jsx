import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { EXPENSE_CATEGORIES } from '../../utils/constants'
import { todayISO } from '../../utils/format'
import TransactionForm from './TransactionForm'

const expenseConfig = {
  singular: 'Expense',
  typeField: 'category',
  typeLabel: 'Category',
  typeOptions: EXPENSE_CATEGORIES,
  showPaymentMethod: true,
}

function renderForm(props = {}) {
  const onSave = props.onSave ?? vi.fn().mockResolvedValue()
  render(<TransactionForm config={expenseConfig} item={null} onSave={onSave} onCancel={vi.fn()} {...props} />)
  return { onSave }
}

describe('TransactionForm', () => {
  it('requires a category and an amount', async () => {
    const { onSave } = renderForm()
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(await screen.findByText('Please choose a category')).toBeInTheDocument()
    expect(screen.getByText('Amount is required')).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()
  })

  it('rejects more than 2 decimal places', async () => {
    renderForm()
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'food')
    await userEvent.type(screen.getByLabelText('Amount'), '12.345')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(await screen.findByText('Use at most 2 decimal places')).toBeInTheDocument()
  })

  it('sends the values when everything is valid', async () => {
    const { onSave } = renderForm()
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'food')
    await userEvent.type(screen.getByLabelText('Amount'), '12.50')
    await userEvent.selectOptions(screen.getByLabelText('Payment Method'), 'card')
    await userEvent.type(screen.getByLabelText('Description (optional)'), 'Lunch')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))

    expect(onSave).toHaveBeenCalledWith({
      category: 'food',
      amount: '12.50',
      date: todayISO(), // defaults to today
      payment_method: 'card',
      description: 'Lunch',
    })
  })

  it('shows errors from the server under the right field', async () => {
    const onSave = vi.fn().mockRejectedValue({
      response: { status: 400, data: { date: ['Date must be in the year 2000 or later.'] } },
    })
    renderForm({ onSave })
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'food')
    await userEvent.type(screen.getByLabelText('Amount'), '5')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(await screen.findByText('Date must be in the year 2000 or later.')).toBeInTheDocument()
  })

  it('fills in the values when editing', () => {
    const item = { id: 1, category: 'bills', amount: '99.00', date: '2026-11-01', payment_method: 'cash', description: 'Rent' }
    renderForm({ item })
    expect(screen.getByLabelText('Amount')).toHaveValue(99)
    expect(screen.getByLabelText('Category')).toHaveValue('bills')
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeInTheDocument()
  })
})
