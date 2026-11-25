import api from './client'

export const authApi = {
  login: (email, password) => api.post('/auth/login/', { email, password }).then((r) => r.data),
  register: (payload) => api.post('/auth/register/', payload).then((r) => r.data),
  logout: (refresh) => api.post('/auth/logout/', { refresh }),
  me: () => api.get('/auth/me/').then((r) => r.data),
  requestPasswordReset: (email) => api.post('/auth/password-reset/', { email }).then((r) => r.data),
  confirmPasswordReset: (payload) => api.post('/auth/password-reset/confirm/', payload).then((r) => r.data),
  updateMe: (data) => api.patch('/auth/me/', data).then((r) => r.data),
  currencies: () => api.get('/auth/currencies/').then((r) => r.data),
  changePassword: (payload) => api.post('/auth/change-password/', payload).then((r) => r.data),
  deleteAccount: (password) => api.post('/auth/delete-account/', { password }),
}
