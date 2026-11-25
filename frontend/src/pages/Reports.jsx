import { useEffect, useState } from 'react'
import { parseApiError } from '../api/client'
import { reportsApi } from '../api/reports'
import CategoryChart from '../components/charts/CategoryChart'
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart'
import SavingsChart from '../components/charts/SavingsChart'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import { Input } from '../components/ui/Input'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import { useAuth } from '../context/AuthContext'
import { downloadCsv } from '../utils/csv'
import { currentMonth, formatDate, formatMoney, shiftMonth, todayISO } from '../utils/format'

const PERIODS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]

// quick date ranges. Each one also picks a sensible period.
function presetRange(name) {
  const today = todayISO()
  const month = currentMonth()
  switch (name) {
    case 'this_month':
      return { date_from: `${month}-01`, date_to: today, period: 'daily' }
    case 'last_3_months':
      return { date_from: `${shiftMonth(month, -2)}-01`, date_to: today, period: 'weekly' }
    case 'this_year':
      return { date_from: `${today.slice(0, 4)}-01-01`, date_to: today, period: 'monthly' }
    default: // last_6_months
      return { date_from: `${shiftMonth(month, -5)}-01`, date_to: today, period: 'monthly' }
  }
}

const PRESETS = [
  { value: 'this_month', label: 'This month' },
  { value: 'last_3_months', label: 'Last 3 months' },
  { value: 'last_6_months', label: 'Last 6 months' },
  { value: 'this_year', label: 'This year' },
]

export default function Reports() {
  const { user } = useAuth()
  const money = (value) => formatMoney(value, user?.currency || 'USD')

  const [filters, setFilters] = useState(presetRange('last_6_months'))
  const [preset, setPreset] = useState('last_6_months')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    reportsApi
      .get(filters)
      .then((data) => {
        if (!cancelled) setReport(data)
      })
      .catch((err) => {
        if (cancelled) return
        // e.g. "Date range is too long for a daily report..." comes back as a field error
        const { message, fields } = parseApiError(err)
        setError(message || Object.values(fields).join(' '))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [filters])

  const choosePreset = (name) => {
    setPreset(name)
    setFilters(presetRange(name))
  }

  const changeFilter = (name, value) => {
    if (!value) return
    setPreset('')
    setFilters({ ...filters, [name]: value })
  }

  const exportCsv = () => {
    const rows = [['Period', 'Income', 'Expenses', 'Savings', 'Total saved']]
    report.series.forEach((s) => rows.push([s.full_label, s.income, s.expenses, s.savings, s.cumulative_savings]))
    downloadCsv(`report-${filters.period}-${filters.date_from}-to-${filters.date_to}.csv`, rows)
  }

  const periodWord = { daily: 'day', weekly: 'week', monthly: 'month' }[filters.period]
  const series = report?.series.map((s) => ({ ...s, fullLabel: s.full_label })) ?? []
  const hasData = report && (Number(report.totals.income) > 0 || Number(report.totals.expenses) > 0)

  return (
    <>
      <PageHeader
        title="Reports"
        description="See how your income, spending and savings change over time."
        actions={
          hasData && (
            <Button variant="secondary" onClick={exportCsv}>
              Download CSV
            </Button>
          )
        }
      />

      {/* filters */}
      <Card className="mb-4">
        <div className="mb-3 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.value}
              onClick={() => choosePreset(p.value)}
              className={
                'rounded border px-3 py-1 text-sm ' +
                (preset === p.value
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-gray-300 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700')
              }
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input label="From" type="date" value={filters.date_from} max={filters.date_to} onChange={(e) => changeFilter('date_from', e.target.value)} />
          <Input label="To" type="date" value={filters.date_to} min={filters.date_from} onChange={(e) => changeFilter('date_to', e.target.value)} />
          <div>
            <span className="mb-1 block text-sm font-medium">Group by</span>
            <div className="flex">
              {PERIODS.map((p, i) => (
                <button
                  key={p.value}
                  onClick={() => setFilters({ ...filters, period: p.value })}
                  className={
                    'flex-1 border px-3 py-1.5 text-sm ' +
                    (i === 0 ? 'rounded-l ' : i === PERIODS.length - 1 ? 'rounded-r ' : '') +
                    (filters.period === p.value
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-gray-300 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700')
                  }
                  aria-pressed={filters.period === p.value}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {error && (
        <Card className="mb-4">
          <p className="text-red-600">{error}</p>
        </Card>
      )}

      {!report && loading && <p className="text-gray-500">Loading...</p>}

      {report && !error && (
        <div className={loading ? 'opacity-60' : ''}>
          <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
            {formatDate(String(report.date_from))} – {formatDate(String(report.date_to))}
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Income" value={money(report.totals.income)} color="green" />
            <StatCard label="Expenses" value={money(report.totals.expenses)} color="red" />
            <StatCard label="Saved" value={money(report.totals.savings)} color={Number(report.totals.savings) < 0 ? 'red' : 'blue'} />
            <StatCard
              label="Savings rate"
              value={report.totals.savings_rate === null ? '-' : `${report.totals.savings_rate}%`}
              color="orange"
            />
          </div>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Average spending: <b>{money(report.totals.average_expenses)}</b> per {periodWord}
          </p>

          {!hasData ? (
            <Card className="mt-4">
              <EmptyState title="No income or expenses in this date range" message="Try a different date range." />
            </Card>
          ) : (
            <>
              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card title="Income vs Expenses">
                  <IncomeExpenseChart data={series} formatMoney={money} />
                </Card>
                <Card title="Total Saved Over Time">
                  <SavingsChart data={series} formatMoney={money} height={288} />
                </Card>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card title="Spending by Category">
                  {report.categories.length > 0 ? (
                    <>
                      <CategoryChart data={report.categories} formatMoney={money} />
                      <BreakdownTable rows={report.categories} money={money} />
                    </>
                  ) : (
                    <EmptyState title="No expenses in this range" />
                  )}
                </Card>
                <Card title="Income by Source">
                  {report.income_sources.length > 0 ? (
                    <BreakdownTable rows={report.income_sources} money={money} />
                  ) : (
                    <EmptyState title="No income in this range" />
                  )}
                </Card>
              </div>

              <Card title={`Details by ${periodWord}`} className="mt-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-100 dark:bg-gray-700">
                      <tr>
                        <th className="p-2">Period</th>
                        <th className="p-2 text-right">Income</th>
                        <th className="p-2 text-right">Expenses</th>
                        <th className="p-2 text-right">Savings</th>
                        <th className="p-2 text-right">Total saved</th>
                      </tr>
                    </thead>
                    <tbody>
                      {report.series.map((s) => (
                        <tr key={String(s.start)} className="border-b border-gray-200 dark:border-gray-700">
                          <td className="p-2 whitespace-nowrap">{s.full_label}</td>
                          <td className="p-2 text-right">{money(s.income)}</td>
                          <td className="p-2 text-right">{money(s.expenses)}</td>
                          <td className={'p-2 text-right ' + (Number(s.savings) < 0 ? 'text-red-600 dark:text-red-400' : '')}>
                            {money(s.savings)}
                          </td>
                          <td className="p-2 text-right">{money(s.cumulative_savings)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="font-semibold">
                      <tr>
                        <td className="p-2">Total</td>
                        <td className="p-2 text-right">{money(report.totals.income)}</td>
                        <td className="p-2 text-right">{money(report.totals.expenses)}</td>
                        <td className="p-2 text-right">{money(report.totals.savings)}</td>
                        <td className="p-2" />
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </Card>
            </>
          )}
        </div>
      )}
    </>
  )
}

// small table: name, amount, % of total
function BreakdownTable({ rows, money }) {
  return (
    <table className="mt-3 w-full text-sm">
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} className="border-t border-gray-200 dark:border-gray-700">
            <td className="py-1">{r.label}</td>
            <td className="py-1 text-right">{money(r.total)}</td>
            <td className="w-14 py-1 text-right text-gray-500">{Math.round(r.percent)}%</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
