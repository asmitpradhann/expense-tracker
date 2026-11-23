import clsx from 'clsx'

const tones = {
  primary: 'bg-primary-50 text-primary-700 dark:bg-primary-700/20 dark:text-primary-500',
  red: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400',
  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
  amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
}

/** KPI tile used on the dashboard: label, big value, optional icon and hint. */
export default function StatCard({ label, value, hint, icon: Icon, tone = 'primary' }) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
        {Icon && (
          <span className={clsx('rounded-lg p-2', tones[tone])}>
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  )
}
