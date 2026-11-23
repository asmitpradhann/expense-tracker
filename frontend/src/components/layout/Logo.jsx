import { Wallet } from 'lucide-react'

export default function Logo() {
  return (
    <div className="flex items-center gap-2">
      <span className="rounded-lg bg-primary-600 p-1.5 text-white">
        <Wallet className="size-5" />
      </span>
      <span className="text-lg font-semibold tracking-tight">Expense Tracker</span>
    </div>
  )
}
