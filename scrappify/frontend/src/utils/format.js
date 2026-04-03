export const formatCurrency = (value) => {
  if (value === null || value === undefined) return '₱0.00'
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
  }).format(value)
}

export const formatDate = (date) => {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-PH', {
    year: 'numeric', month: 'short', day: 'numeric',
  })
}

export const formatNumber = (value) => {
  if (value === null || value === undefined) return '0'
  return new Intl.NumberFormat('en-PH').format(value)
}

export const stockStatusColor = (status) => {
  switch (status) {
    case 'IN_STOCK': return 'bg-green-100 text-green-700'
    case 'LOW_STOCK': return 'bg-yellow-100 text-yellow-700'
    case 'OUT_OF_STOCK': return 'bg-red-100 text-red-700'
    default: return 'bg-gray-100 text-gray-600'
  }
}

export const stockStatusLabel = (status) => {
  switch (status) {
    case 'IN_STOCK': return 'In Stock'
    case 'LOW_STOCK': return 'Low Stock'
    case 'OUT_OF_STOCK': return 'Out of Stock'
    default: return status
  }
}
