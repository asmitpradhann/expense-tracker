import clsx from 'clsx'
import { forwardRef, useId } from 'react'

const fieldClass =
  'block w-full rounded-lg border-0 bg-white px-3 py-2 text-sm ring-1 ring-slate-300 placeholder:text-slate-400 ' +
  'focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-slate-900 dark:ring-slate-700'

function Field({ id, label, error, children }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      {children}
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  )
}

/** Text/number/date input with label and error message. Works with react-hook-form's register(). */
export const Input = forwardRef(function Input({ label, error, className, id, ...props }, ref) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <Field id={inputId} label={label} error={error}>
      <input
        ref={ref}
        id={inputId}
        aria-invalid={!!error}
        className={clsx(fieldClass, error && 'ring-red-500', className)}
        {...props}
      />
    </Field>
  )
})

/** Select with label; `options` is [{ value, label }]. */
export const Select = forwardRef(function Select({ label, error, options = [], className, id, ...props }, ref) {
  const autoId = useId()
  const selectId = id ?? autoId
  return (
    <Field id={selectId} label={label} error={error}>
      <select
        ref={ref}
        id={selectId}
        aria-invalid={!!error}
        className={clsx(fieldClass, error && 'ring-red-500', className)}
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  )
})
