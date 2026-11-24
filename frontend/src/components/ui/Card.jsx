import clsx from 'clsx'

export default function Card({ title, action, className, children }) {
  return (
    <div className={clsx('rounded border border-gray-300 bg-white p-4 dark:border-gray-700 dark:bg-gray-800', className)}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between border-b border-gray-200 pb-2 dark:border-gray-700">
          <h2 className="text-lg font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </div>
  )
}
