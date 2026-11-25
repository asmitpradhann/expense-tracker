import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { budgetsApi } from '../api/budgets'
import api, { parseApiError } from '../api/client'
import BudgetWarnings from '../components/budgets/BudgetWarnings'
import CategoryChart from '../components/charts/CategoryChart'
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import { useAuth } from '../context/AuthContext'
import { formatDate, formatMoney } from '../utils/format'

export default function Dashboard() {
  const { user } = useAuth()
  const currency = user?.currency || 'USD'
  const money = (value) => formatMoney(value, currency)

  const [data, setData] = useState(null)
  const [budgets, setBudgets] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/dashboard/summary/')
      .then((res) => setData(res.data))
      .catch((err) => setError(parseApiError(err).message))
    // budget warnings are optional, so ignore errors here
    budgetsApi
      .status()
      .then((res) => setBudgets(res.budgets))
      .catch(() => {})
  }, [])

  if (error) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <Card>
          <p className="py-6 text-center text-red-600">{error}</p>
        </Card>
      </>
    )
  }

  if (!data) {
    return (
      <>
        <PageHeader title="Dashboard" />
        <p className="text-gray-500">Loading...</p>
      </>
    )
  }

  const month = data.this_month
  const monthName = new Date(month.month + '-01T00:00').toLocaleDateString(undefined, { month: 'long' })
  const monthExpenses = Number(month.expenses)
  const hasTrendData = data.monthly_trend.some((m) => Number(m.income) > 0 || Number(m.expenses) > 0)

  return (
    <>
      <PageHeader title="Dashboard" description={`Hi ${user?.full_name || 'there'}, here is your summary.`} />

      <BudgetWarnings budgets={budgets} money={money} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Income" value={money(data.total_income)} color="green" />
        <StatCard label="Total Expenses" value={money(data.total_expenses)} color="red" />
        <StatCard
          label="Balance"
          value={money(data.balance)}
          color={Number(data.balance) < 0 ? 'red' : 'blue'}
        />
        <StatCard
          label={`Savings in ${monthName}`}
          value={money(month.savings)}
          color={Number(month.savings) < 0 ? 'red' : 'orange'}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card title="Income vs Expenses (last 6 months)" className="lg:col-span-3">
          {hasTrendData ? (
            <IncomeExpenseChart
              data={data.monthly_trend.map((m) => ({ ...m, label: m.label.split(' ')[0], fullLabel: m.label }))}
              formatMoney={money}
            />
          ) : (
            <EmptyState title="No data yet" message="Add some income and expenses to see the chart." />
          )}
        </Card>

        <Card title={`Spending by Category (${monthName})`} className="lg:col-span-2">
          {data.category_breakdown.length > 0 ? (
            <>
              <CategoryChart data={data.category_breakdown} formatMoney={money} />
              {/* same numbers as a small table */}
              <table className="mt-3 w-full text-sm">
                <tbody>
                  {data.category_breakdown.map((c) => (
                    <tr key={c.category} className="border-t border-gray-200 dark:border-gray-700">
                      <td className="py-1">{c.label}</td>
                      <td className="py-1 text-right">{money(c.total)}</td>
                      <td className="w-14 py-1 text-right text-gray-500">
                        {Math.round((Number(c.total) / monthExpenses) * 100)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <EmptyState title="No expenses this month" />
          )}
        </Card>
      </div>

      <Card
        title="Recent Transactions"
        className="mt-4"
        action={
          <span className="text-sm">
            <Link to="/income" className="mr-3 text-blue-600 hover:underline">
              All income
            </Link>
            <Link to="/expenses" className="text-blue-600 hover:underline">
              All expenses
            </Link>
          </span>
        }
      >
        {data.recent_transactions.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            action={
              <Link to="/expenses" className="text-blue-600 underline">
                Add your first expense
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
            {data.recent_transactions.map((t) => (
              <li key={`${t.type}-${t.id}`} className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium">
                    {t.label}
                    <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                      {t.type === 'income' ? 'Income' : 'Expense'}
                    </span>
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatDate(t.date)}
                    {t.description && ` · ${t.description}`}
                  </p>
                </div>
                <span
                  className={
                    'font-semibold ' +
                    (t.type === 'income' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400')
                  }
                >
                  {t.type === 'income' ? '+' : '-'}
                  {money(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}
