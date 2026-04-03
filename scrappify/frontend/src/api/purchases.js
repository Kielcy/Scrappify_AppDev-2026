import api from './axios'

export const getPurchases = () => api.get('/purchases')
export const getPurchase = (id) => api.get(`/purchases/${id}`)
export const createPurchase = (data) => api.post('/purchases', data)
export const updatePurchase = (id, data) => api.put(`/purchases/${id}`, data)
export const voidPurchase = (id) => api.patch(`/purchases/${id}/void`)
