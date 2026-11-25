import api from './client'

export const reportsApi = {
  get: (params) => api.get('/reports/', { params }).then((r) => r.data),
}
