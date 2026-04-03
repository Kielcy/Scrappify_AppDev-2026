import api from './axios'

export const getPriceHistory = (materialId) =>
  api.get(`/analytics/materials/${materialId}/price-history`)

export const getStockHistory = (materialId, days) =>
  api.get(`/analytics/materials/${materialId}/stock-history`, { params: days ? { days } : {} })
