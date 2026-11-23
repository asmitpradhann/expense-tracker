import { ArrowDownCircle, ArrowUpCircle, PiggyBank, Wallet } from 'lucide-react'
import Card from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'

// Layout preview — real numbers come from the API in Phase 5.
export default function Dashboard() {
  return (
    <>
      <PageHeader title="Dashboard" description="Your financial overview at a glance." />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total income" value="—" icon={ArrowDownCircle} tone="primary" />
        <StatCard label="Total expenses" value="—" icon={ArrowUpCircle} tone="red" />
        <StatCard label="Current balance" value="—" icon={Wallet} tone="blue" />
        <StatCard label="Savings this month" value="—" icon={PiggyBank} tone="amber" />
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card title="Monthly trend" className="lg:col-span-2">
          <EmptyState title="No data yet" message="Your income and spending trend will appear here." />
        </Card>
        <Card title="Spending by category">
          <EmptyState title="No expenses yet" message="Add expenses to see where your money goes." />
        </Card>
      </div>
      <Card title="Recent transactions" className="mt-6">
        <EmptyState title="No transactions yet" message="Your latest income and expenses will show up here." />
      </Card>
    </>
  )
}
