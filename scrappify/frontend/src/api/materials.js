import api from './axios'

export const getMaterials = (params) => api.get('/materials', { params })
export const getMaterial = (id) => api.get(`/materials/${id}`)
export const createMaterial = (data) => api.post('/materials', data)
export const updateMaterial = (id, data) => api.put(`/materials/${id}`, data)
export const updateMaterialPrice = (id, price) => api.patch(`/materials/${id}/price`, { defaultPrice: price })
export const deleteMaterial = (id) => api.delete(`/materials/${id}`)
export const getCategories = () => api.get('/materials/categories')
export const findOrCreateMaterial = (data) => api.post('/materials/find-or-create', data)
