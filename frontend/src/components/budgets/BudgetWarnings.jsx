import { Link } from 'react-router-dom'

// yellow / red boxes for budgets that are close to the limit or over it
export default function BudgetWarnings({ budgets, money }) {
  const exceeded = budgets.filter((b) => b.state === 'exceeded')
  const warning = budgets.filter((b) => b.state === 'warning')
  if (exceeded.length === 0 && warning.length === 0) return null

  return (
    <div className="mb-4 space-y-2">
      {exceeded.length > 0 && (
        <div role="alert" className="rounded border border-red-400 bg-red-50 px-3 py-2 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-300">
          <b>Over budget:</b>{' '}
          {exceeded.map((b) => `${b.category_display} (${money(-b.remaining)} over)`).join(', ')}.{' '}
          <Link to="/budgets" className="underline">
            View budgets
          </Link>
        </div>
      )}
      {warning.length > 0 && (
        <div role="alert" className="rounded border border-yellow-400 bg-yellow-50 px-3 py-2 text-sm text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300">
          <b>Almost at the limit:</b>{' '}
          {warning.map((b) => `${b.category_display} (${Math.round(b.percent)}% used)`).join(', ')}.{' '}
          <Link to="/budgets" className="underline">
            View budgets
          </Link>
        </div>
      )}
    </div>
  )
}
