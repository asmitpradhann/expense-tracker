import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import PasswordForm from './PasswordForm'

describe('PasswordForm', () => {
  it('is closed at first and opens when the title is clicked', async () => {
    render(<PasswordForm />)
    expect(screen.queryByLabelText('Current password')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Change Password/ }))
    expect(screen.getByLabelText('Current password')).toBeInTheDocument()
    expect(screen.getByLabelText('New password')).toBeInTheDocument()
  })

  it('closes again with Cancel', async () => {
    render(<PasswordForm />)
    await userEvent.click(screen.getByRole('button', { name: /Change Password/ }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByLabelText('Current password')).not.toBeInTheDocument()
  })
})
