import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { parseApiError } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { PAYMENT_METHODS } from '../../utils/constants'
import { formatDate, formatMoney } from '../../utils/format'
import Button from '../ui/Button'
import Card from '../ui/Card'
import EmptyState from '../ui/EmptyState'
import { Input, Select } from '../ui/Input'
import Modal from '../ui/Modal'
import PageHeader from '../ui/PageHeader'
import TransactionForm from './TransactionForm'

const PAGE_SIZE = 20 // same as PAGE_SIZE in the Django settings

const emptyFilters = { search: '', type: '', payment_method: '', date_from: '', date_to: '' }

// Shared page for Income and Expenses. `config` says which fields/labels to use.
export default function TransactionsPage({ config }) {
  const { user } = useAuth()
  const currency = user?.currency || 'USD'

  const [data, setData] = useState({ results: [], count: 0, total: '0' })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState(emptyFilters)
  const [search, setSearch] = useState('') // what is typed, copied to filters.search after a short delay

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // wait until the user stops typing before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((f) => (f.search === search ? f : { ...f, search }))
      setPage(1)
    }, 400)
    return () => clearTimeout(timer)
  }, [search])

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    // only send filters that have a value
    const params = { page }
    if (filters.search) params.search = filters.search
    if (filters.type) params[config.typeField] = filters.type
    if (filters.payment_method) params.payment_method = filters.payment_method
    if (filters.date_from) params.date_from = filters.date_from
    if (filters.date_to) params.date_to = filters.date_to
    try {
      setData(await config.api.list(params))
    } catch (err) {
      // page number too high (e.g. after deleting the last item on a page) -> go back one
      if (err.response?.status === 404 && page > 1) setPage(page - 1)
      else setError(parseApiError(err).message)
    } finally {
      setLoading(false)
    }
  }, [config, filters, page])

  useEffect(() => {
    loadData()
  }, [loadData])

  const changeFilter = (name, value) => {
    setFilters({ ...filters, [name]: value })
    setPage(1)
  }

  const clearFilters = () => {
    setFilters(emptyFilters)
    setSearch('')
    setPage(1)
  }

  const openAdd = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (item) => {
    setEditing(item)
    setFormOpen(true)
  }

  const closeForm = () => setFormOpen(false)

  const handleSave = async (values) => {
    if (editing) {
      await config.api.update(editing.id, values)
      toast.success(`${config.singular} updated`)
    } else {
      await config.api.create(values)
      toast.success(`${config.singular} added`)
    }
    setFormOpen(false)
    loadData()
    if (config.afterSave) config.afterSave(values)
  }

  const handleDelete = async () => {
    setDeleteLoading(true)
    try {
      await config.api.remove(deleting.id)
      toast.success(`${config.singular} deleted`)
      setDeleting(null)
      loadData()
    } catch (err) {
      toast.error(parseApiError(err).message)
    } finally {
      setDeleteLoading(false)
    }
  }

  const hasFilters = search || Object.values(filters).some((v) => v)
  const totalPages = Math.max(1, Math.ceil(data.count / PAGE_SIZE))
  const typeName = (item) => item[config.typeField + '_display']

  return (
    <>
      <PageHeader title={config.title} actions={<Button onClick={openAdd}>+ Add {config.singular}</Button>} />

      {/* Filters */}
      <Card className="mb-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Input label="Search" placeholder="Search description..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select
            label={config.typeLabel}
            value={filters.type}
            onChange={(e) => changeFilter('type', e.target.value)}
            options={[{ value: '', label: 'All' }, ...config.typeOptions]}
          />
          {config.showPaymentMethod && (
            <Select
              label="Payment Method"
              value={filters.payment_method}
              onChange={(e) => changeFilter('payment_method', e.target.value)}
              options={[{ value: '', label: 'All' }, ...PAYMENT_METHODS]}
            />
          )}
          <Input label="From" type="date" value={filters.date_from} onChange={(e) => changeFilter('date_from', e.target.value)} />
          <Input label="To" type="date" value={filters.date_to} onChange={(e) => changeFilter('date_to', e.target.value)} />
        </div>
        {hasFilters && (
          <button onClick={clearFilters} className="mt-3 text-sm text-blue-600 underline">
            Clear filters
          </button>
        )}
      </Card>

      <Card>
        <div className="mb-3 flex flex-wrap justify-between gap-2 text-sm text-gray-600 dark:text-gray-400">
          <span>
            {data.count} {data.count === 1 ? 'record' : 'records'}
          </span>
          <span>
            Total: <b className={config.amountColor}>{formatMoney(data.total, currency)}</b>
          </span>
        </div>

        {error && <p className="py-4 text-center text-red-600">{error}</p>}

        {!error && loading && data.results.length === 0 && <p className="py-8 text-center text-gray-500">Loading...</p>}

        {!error && !loading && data.results.length === 0 && (
          <EmptyState
            title={hasFilters ? 'No results found' : `No ${config.title.toLowerCase()} yet`}
            message={hasFilters ? 'Try changing or clearing the filters.' : `Click "+ Add ${config.singular}" to add your first one.`}
          />
        )}

        {data.results.length > 0 && (
          <div className={loading ? 'opacity-60' : ''}>
            {/* table for bigger screens */}
            <table className="hidden w-full text-left text-sm md:table">
              <thead className="bg-gray-100 dark:bg-gray-700">
                <tr>
                  <th className="p-2">Date</th>
                  <th className="p-2">{config.typeLabel}</th>
                  {config.showPaymentMethod && <th className="p-2">Payment</th>}
                  <th className="p-2">Description</th>
                  <th className="p-2 text-right">Amount</th>
                  <th className="p-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.results.map((item) => (
                  <tr key={item.id} className="border-b border-gray-200 dark:border-gray-700">
                    <td className="p-2 whitespace-nowrap">{formatDate(item.date)}</td>
                    <td className="p-2">{typeName(item)}</td>
                    {config.showPaymentMethod && <td className="p-2">{item.payment_method_display}</td>}
                    <td className="p-2 text-gray-600 dark:text-gray-400">{item.description || '-'}</td>
                    <td className={`p-2 text-right font-semibold ${config.amountColor}`}>
                      {formatMoney(item.amount, currency)}
                    </td>
                    <td className="p-2 text-right whitespace-nowrap">
                      <button onClick={() => openEdit(item)} className="mr-3 text-blue-600 hover:underline">
                        Edit
                      </button>
                      <button onClick={() => setDeleting(item)} className="text-red-600 hover:underline">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* simple list for phones */}
            <ul className="divide-y divide-gray-200 md:hidden dark:divide-gray-700">
              {data.results.map((item) => (
                <li key={item.id} className="py-3">
                  <div className="flex justify-between">
                    <span className="font-medium">{typeName(item)}</span>
                    <span className={`font-semibold ${config.amountColor}`}>{formatMoney(item.amount, currency)}</span>
                  </div>
                  <p className="text-sm text-gray-500">
                    {formatDate(item.date)}
                    {config.showPaymentMethod && ` · ${item.payment_method_display}`}
                  </p>
                  {item.description && <p className="text-sm">{item.description}</p>}
                  <div className="mt-1 text-sm">
                    <button onClick={() => openEdit(item)} className="mr-4 text-blue-600">
                      Edit
                    </button>
                    <button onClick={() => setDeleting(item)} className="text-red-600">
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between text-sm">
            <Button variant="secondary" size="sm" disabled={page === 1} onClick={() => setPage(page - 1)}>
              Previous
            </Button>
            <span>
              Page {page} of {totalPages}
            </span>
            <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              Next
            </Button>
          </div>
        )}
      </Card>

      <Modal open={formOpen} onClose={closeForm} title={editing ? `Edit ${config.singular}` : `Add ${config.singular}`}>
        {/* key makes the form reset when switching between add and edit */}
        <TransactionForm key={editing?.id ?? 'new'} config={config} item={editing} onSave={handleSave} onCancel={closeForm} />
      </Modal>

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={`Delete ${config.singular}`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={deleteLoading} onClick={handleDelete}>
              Delete
            </Button>
          </>
        }
      >
        {deleting && (
          <p>
            Are you sure you want to delete this {config.singular.toLowerCase()} of{' '}
            <b>{formatMoney(deleting.amount, currency)}</b> ({typeName(deleting)}, {formatDate(deleting.date)})? This
            cannot be undone.
          </p>
        )}
      </Modal>
    </>
  )
}
