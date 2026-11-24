import { expensesApi } from '../api/transactions'
import TransactionsPage from '../components/transactions/TransactionsPage'
import { checkBudgetAfterExpense } from '../utils/budgetAlerts'
import { EXPENSE_CATEGORIES } from '../utils/constants'

const expenseConfig = {
  title: 'Expenses',
  singular: 'Expense',
  api: expensesApi,
  typeField: 'category',
  typeLabel: 'Category',
  typeOptions: EXPENSE_CATEGORIES,
  showPaymentMethod: true,
  amountColor: 'text-red-600 dark:text-red-400',
  afterSave: checkBudgetAfterExpense, // show a warning if a budget is nearly used up or exceeded
}

export default function Expenses() {
  return <TransactionsPage config={expenseConfig} />
}
