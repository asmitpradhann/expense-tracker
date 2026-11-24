import clsx from 'clsx'
import { forwardRef, useId } from 'react'

const inputClass =
  'w-full rounded border border-gray-400 bg-white px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none ' +
  'dark:border-gray-600 dark:bg-gray-900'

export const Input = forwardRef(function Input({ label, error, className, id, ...props }, ref) {
  const autoId = useId()
  const inputId = id || autoId
  return (
    <div>
      {label && (
        <label htmlFor={inputId} className="mb-1 block text-sm font-medium">
          {label}
        </label>
      )}
      <input ref={ref} id={inputId} className={clsx(inputClass, error && 'border-red-500', className)} {...props} />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  )
})

// options = [{ value, label }]
export const Select = forwardRef(function Select({ label, error, options = [], className, id, ...props }, ref) {
  const autoId = useId()
  const selectId = id || autoId
  return (
    <div>
      {label && (
        <label htmlFor={selectId} className="mb-1 block text-sm font-medium">
          {label}
        </label>
      )}
      <select ref={ref} id={selectId} className={clsx(inputClass, error && 'border-red-500', className)} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  )
})
