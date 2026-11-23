import axios from 'axios'

// Single axios instance for the whole app. JWT headers and token refresh are added in Phase 3.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api',
})

export default api
