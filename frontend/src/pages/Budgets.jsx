import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { budgetsApi } from '../api/budgets'
import { parseApiError } from '../api/client'
import BudgetForm from '../components/budgets/BudgetForm'
import BudgetProgress from '../components/budgets/BudgetProgress'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import { useAuth } from '../context/AuthContext'
import { currentMonth, formatMonth, formatMoney, shiftMonth } from '../utils/format'

export default function Budgets() {
  const { user } = useAuth()
  const money = (value) => formatMoney(value, user?.currency || 'USD')

  const [month, setMonth] = useState(currentMonth())
  const [budgets, setBudgets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)

  const loadBudgets = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await budgetsApi.status(month)
      setBudgets(data.budgets)
    } catch (err) {
      setError(parseApiError(err).message)
    } finally {
      setLoading(false)
    }
  }, [month])

  useEffect(() => {
    loadBudgets()
  }, [loadBudgets])

  const openAdd = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (budget) => {
    setEditing(budget)
    setFormOpen(true)
  }

  const handleSave = async (values) => {
    if (editing) {
      await budgetsApi.update(editing.id, values)
      toast.success('Budget updated')
    } else {
      await budgetsApi.create(values)
      toast.success('Budget added')
    }
    setFormOpen(false)
    loadBudgets()
  }

  const handleDelete = async () => {
    setBusy(true)
    try {
      await budgetsApi.remove(deleting.id)
      toast.success('Budget deleted')
      setDeleting(null)
      loadBudgets()
    } catch (err) {
      toast.error(parseApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  const copyPreviousMonth = async () => {
    const previous = shiftMonth(month, -1)
    setBusy(true)
    try {
      const result = await budgetsApi.copy(previous, month)
      if (result.copied > 0) toast.success(`Copied ${result.copied} budget(s) from ${formatMonth(previous)}`)
      else toast(`No budgets to copy from ${formatMonth(previous)}`)
      loadBudgets()
    } catch (err) {
      toast.error(parseApiError(err).message)
    } finally {
      setBusy(false)
    }
  }

  const overall = budgets.find((b) => b.category === '')
  const categoryBudgets = budgets.filter((b) => b.category !== '')
  const usedCategories = budgets.map((b) => b.category)
  const isPastMonth = month < currentMonth()

  const renderRow = (b) => (
    <div key={b.id} className="border-b border-gray-200 py-3 last:border-0 dark:border-gray-700">
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-medium">{b.category_display}</span>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {money(b.spent)} of {money(b.amount)}
          {' · '}
          {Number(b.remaining) >= 0 ? (
            <>{money(b.remaining)} left</>
          ) : (
            <span className="text-red-600 dark:text-red-400">{money(-b.remaining)} over</span>
          )}
        </span>
      </div>
      <BudgetProgress percent={b.percent} state={b.state} />
      <div className="mt-2 text-sm">
        <button onClick={() => openEdit(b)} className="mr-4 text-blue-600 hover:underline">
          Edit
        </button>
        <button onClick={() => setDeleting(b)} className="text-red-600 hover:underline">
          Delete
        </button>
      </div>
    </div>
  )

  return (
    <>
      <PageHeader
        title="Budgets"
        description="Set spending limits for each month. Budgets start fresh every month."
        actions={<Button onClick={openAdd}>+ Add Budget</Button>}
      />

      {/* month picker */}
      <Card className="mb-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setMonth(shiftMonth(month, -1))}>
            &larr; Prev
          </Button>
          <input
            type="month"
            value={month}
            onChange={(e) => e.target.value && setMonth(e.target.value)}
            className="rounded border border-gray-400 bg-white px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-900"
            aria-label="Month"
          />
          <Button variant="secondary" size="sm" onClick={() => setMonth(shiftMonth(month, 1))}>
            Next &rarr;
          </Button>
          {month !== currentMonth() && (
            <button onClick={() => setMonth(currentMonth())} className="text-sm text-blue-600 underline">
              This month
            </button>
          )}
        </div>
      </Card>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      {loading && budgets.length === 0 ? (
        <p className="text-gray-500">Loading...</p>
      ) : budgets.length === 0 && !error ? (
        <Card>
          <EmptyState
            title={`No budgets for ${formatMonth(month)}`}
            message={isPastMonth ? 'You did not set any budgets for this month.' : 'Add a budget or copy last month’s budgets.'}
            action={
              <div className="flex justify-center gap-2">
                <Button onClick={openAdd}>+ Add Budget</Button>
                <Button variant="secondary" onClick={copyPreviousMonth} loading={busy}>
                  Copy from {formatMonth(shiftMonth(month, -1))}
                </Button>
              </div>
            }
          />
        </Card>
      ) : (
        <div className={`space-y-4 ${loading ? 'opacity-60' : ''}`}>
          <Card title="Overall Monthly Budget">
            {overall ? (
              renderRow(overall)
            ) : (
              <p className="text-sm text-gray-500">
                No overall budget set.{' '}
                <button onClick={openAdd} className="text-blue-600 underline">
                  Add one
                </button>
              </p>
            )}
          </Card>
          <Card title="Category Budgets">
            {categoryBudgets.length > 0 ? (
              categoryBudgets.map(renderRow)
            ) : (
              <p className="text-sm text-gray-500">No category budgets set.</p>
            )}
          </Card>
        </div>
      )}

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Budget' : 'Add Budget'}>
        <BudgetForm
          key={editing?.id ?? `new-${month}`}
          month={month}
          budget={editing}
          usedCategories={usedCategories}
          onSave={handleSave}
          onCancel={() => setFormOpen(false)}
        />
      </Modal>

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete Budget"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={busy} onClick={handleDelete}>
              Delete
            </Button>
          </>
        }
      >
        {deleting && (
          <p>
            Delete the <b>{deleting.category_display}</b> budget of {money(deleting.amount)} for {formatMonth(month)}?
          </p>
        )}
      </Modal>
    </>
  )
}
