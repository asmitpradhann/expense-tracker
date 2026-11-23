import clsx from 'clsx'
import { AlertCircle, CheckCircle2 } from 'lucide-react'

const styles = {
  error: 'bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/30',
  success:
    'bg-primary-50 text-primary-700 ring-primary-500/30 dark:bg-primary-700/20 dark:text-primary-500 dark:ring-primary-500/30',
}

export default function Alert({ type = 'error', children }) {
  if (!children) return null
  const Icon = type === 'success' ? CheckCircle2 : AlertCircle
  return (
    <div role="alert" className={clsx('flex items-start gap-2 rounded-lg p-3 text-sm ring-1', styles[type])}>
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div>{children}</div>
    </div>
  )
}
