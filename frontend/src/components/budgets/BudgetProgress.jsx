// progress bar for one budget. state comes from the API: "ok" | "warning" | "exceeded"
const styles = {
  ok: { bar: 'bg-green-600', text: 'text-green-700 dark:text-green-400', label: 'OK' },
  warning: { bar: 'bg-yellow-500', text: 'text-yellow-700 dark:text-yellow-400', label: 'Warning' },
  exceeded: { bar: 'bg-red-600', text: 'text-red-700 dark:text-red-400', label: 'Over budget' },
}

export default function BudgetProgress({ percent, state }) {
  const style = styles[state] || styles.ok
  const width = Math.min(percent, 100)
  return (
    <div className="flex items-center gap-3">
      <div
        className="h-3 flex-1 overflow-hidden rounded bg-gray-200 dark:bg-gray-700"
        role="progressbar"
        aria-valuenow={Math.round(percent)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={`h-full ${style.bar}`} style={{ width: `${width}%` }} />
      </div>
      <span className={`w-28 text-right text-sm font-medium ${style.text}`}>
        {Math.round(percent)}% · {style.label}
      </span>
    </div>
  )
}
