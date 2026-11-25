import { useState } from 'react'
import toast from 'react-hot-toast'
import { authApi } from '../../api/auth'
import { parseApiError } from '../../api/client'
import { tokens } from '../../api/tokens'
import { useAuth } from '../../context/AuthContext'
import Button from '../ui/Button'
import { Input } from '../ui/Input'
import Modal from '../ui/Modal'

export default function DeleteAccount() {
  const { setUser } = useAuth()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmText, setConfirmText] = useState('')
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  const close = () => {
    setOpen(false)
    setPassword('')
    setConfirmText('')
    setError('')
  }

  const handleDelete = async () => {
    setDeleting(true)
    setError('')
    try {
      await authApi.deleteAccount(password)
      tokens.clear()
      toast.success('Your account has been deleted.')
      setUser(null) // the route guard sends us to /login
    } catch (err) {
      const { message, fields } = parseApiError(err)
      setError(fields.password || message || 'Could not delete the account.')
      setDeleting(false)
    }
  }

  const canDelete = password.length > 0 && confirmText === 'DELETE'

  return (
    <div className="rounded border border-red-300 bg-white p-4 dark:border-red-800 dark:bg-gray-800">
      <h2 className="mb-2 text-lg font-semibold text-red-700 dark:text-red-400">Delete Account</h2>
      <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
        This permanently deletes your account and all your income, expenses and budgets. This cannot be undone.
      </p>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Delete my account
      </Button>

      <Modal
        open={open}
        onClose={close}
        title="Delete account?"
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} disabled={!canDelete} loading={deleting}>
              Delete forever
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-sm">All of your data will be deleted. To confirm, enter your password and type DELETE.</p>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Input label='Type "DELETE"' value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
        </div>
      </Modal>
    </div>
  )
}
