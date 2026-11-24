import api from './client'

export const budgetsApi = {
  list: (month) => api.get('/budgets/', { params: { month } }).then((r) => r.data),
  status: (month) => api.get('/budgets/status/', { params: month ? { month } : {} }).then((r) => r.data),
  create: (data) => api.post('/budgets/', data).then((r) => r.data),
  update: (id, data) => api.patch(`/budgets/${id}/`, data).then((r) => r.data),
  remove: (id) => api.delete(`/budgets/${id}/`),
  copy: (fromMonth, toMonth) =>
    api.post('/budgets/copy/', { from_month: fromMonth, to_month: toMonth }).then((r) => r.data),
}
