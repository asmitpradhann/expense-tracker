import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'

// TODO (Phase 5): load real numbers from the API
export default function Dashboard() {
  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Income" value="-" color="green" />
        <StatCard label="Total Expenses" value="-" color="red" />
        <StatCard label="Balance" value="-" color="blue" />
        <StatCard label="Savings This Month" value="-" color="orange" />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card title="Monthly Trend" className="lg:col-span-2">
          <EmptyState title="No data yet" />
        </Card>
        <Card title="Spending by Category">
          <EmptyState title="No expenses yet" />
        </Card>
      </div>
      <Card title="Recent Transactions" className="mt-4">
        <EmptyState title="No transactions yet" />
      </Card>
    </>
  )
}
