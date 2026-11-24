import { incomesApi } from '../api/transactions'
import TransactionsPage from '../components/transactions/TransactionsPage'
import { INCOME_SOURCES } from '../utils/constants'

const incomeConfig = {
  title: 'Income',
  singular: 'Income',
  api: incomesApi,
  typeField: 'source',
  typeLabel: 'Source',
  typeOptions: INCOME_SOURCES,
  showPaymentMethod: false,
  amountColor: 'text-green-600 dark:text-green-400',
}

export default function Income() {
  return <TransactionsPage config={incomeConfig} />
}
