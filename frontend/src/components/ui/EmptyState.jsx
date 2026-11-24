export default function EmptyState({ title, message, action }) {
  return (
    <div className="py-8 text-center text-gray-500 dark:text-gray-400">
      <p className="font-medium">{title}</p>
      {message && <p className="mt-1 text-sm">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
