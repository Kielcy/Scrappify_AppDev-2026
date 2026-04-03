import api from './axios'

export const getBuyers = () => api.get('/buyers')
export const getActiveBuyers = () => api.get('/buyers/active')
export const getBuyer = (id) => api.get(`/buyers/${id}`)
export const createBuyer = (data) => api.post('/buyers', data)
export const updateBuyer = (id, data) => api.put(`/buyers/${id}`, data)
export const deactivateBuyer = (id) => api.patch(`/buyers/${id}/deactivate`)
export const deleteBuyer = (id) => api.delete(`/buyers/${id}`)
