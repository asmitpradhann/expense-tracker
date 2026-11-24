export default function Alert({ type = 'error', children }) {
  if (!children) return null
  const style =
    type === 'success'
      ? 'border-green-400 bg-green-50 text-green-800 dark:bg-green-900/30 dark:text-green-300'
      : 'border-red-400 bg-red-50 text-red-800 dark:bg-red-900/30 dark:text-red-300'
  return (
    <div role="alert" className={`rounded border px-3 py-2 text-sm ${style}`}>
      {children}
    </div>
  )
}
