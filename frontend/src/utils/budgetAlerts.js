import toast from 'react-hot-toast'
import { budgetsApi } from '../api/budgets'

// After an expense is saved: warn if its category budget or the overall budget
// for that month is now close to the limit or over it.
export async function checkBudgetAfterExpense(expense) {
  try {
    const month = expense.date.slice(0, 7)
    const { budgets } = await budgetsApi.status(month)
    const related = budgets.filter((b) => b.category === '' || b.category === expense.category)
    for (const b of related) {
      const name = b.category === '' ? 'overall' : b.category_display
      if (b.state === 'exceeded') {
        toast.error(`You are over your ${name} budget (${Math.round(b.percent)}% used)`, { duration: 6000 })
      } else if (b.state === 'warning') {
        toast(`Heads up: ${Math.round(b.percent)}% of your ${name} budget is used`, { icon: '⚠️', duration: 6000 })
      }
    }
  } catch {
    // the expense was saved fine; the budget check is just extra info
  }
}
