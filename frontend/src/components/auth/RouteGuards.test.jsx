import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { useAuth } from '../../context/AuthContext'
import { GuestRoute, ProtectedRoute } from './RouteGuards'

vi.mock('../../context/AuthContext', () => ({ useAuth: vi.fn() }))

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<p>Login page</p>} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/expenses" element={<p>Expenses page</p>} />
          <Route path="/dashboard" element={<p>Dashboard page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('route guards', () => {
  it('sends logged-out users to the login page', () => {
    useAuth.mockReturnValue({ isAuthenticated: false, loading: false })
    renderAt('/expenses')
    expect(screen.getByText('Login page')).toBeInTheDocument()
    expect(screen.queryByText('Expenses page')).not.toBeInTheDocument()
  })

  it('shows the page to logged-in users', () => {
    useAuth.mockReturnValue({ isAuthenticated: true, loading: false })
    renderAt('/expenses')
    expect(screen.getByText('Expenses page')).toBeInTheDocument()
  })

  it('shows "Loading..." while the saved session is being checked', () => {
    useAuth.mockReturnValue({ isAuthenticated: false, loading: true })
    renderAt('/expenses')
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('sends logged-in users away from the login page', () => {
    useAuth.mockReturnValue({ isAuthenticated: true, loading: false })
    renderAt('/login')
    expect(screen.getByText('Dashboard page')).toBeInTheDocument()
  })
})
