import api from './axios'

export const registerAdmin = (data) => api.post('/auth/register', data)
export const loginAdmin = (data) => api.post('/auth/login', data)
