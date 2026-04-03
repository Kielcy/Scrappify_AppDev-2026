import api from './axios'

export const getReport = (type, from, to) => {
  const params = { type }
  if (from) params.from = from
  if (to) params.to = to
  return api.get('/reports', { params })
}

export const getDashboard = () => api.get('/dashboard')
