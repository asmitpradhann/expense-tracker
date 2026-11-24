import api from './client'

function makeApi(path) {
  return {
    list: (params) => api.get(`/${path}/`, { params }).then((r) => r.data),
    create: (data) => api.post(`/${path}/`, data).then((r) => r.data),
    update: (id, data) => api.put(`/${path}/${id}/`, data).then((r) => r.data),
    remove: (id) => api.delete(`/${path}/${id}/`),
  }
}

export const incomesApi = makeApi('incomes')
export const expensesApi = makeApi('expenses')
