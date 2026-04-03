import { useEffect, useState } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'
import { getStockHistory } from '../api/analytics'
import { getMaterials } from '../api/materials'
import { formatNumber } from '../utils/format'

const DAYS_OPTIONS = [
  { label: '7 days', value: 7 },
  { label: '30 days', value: 30 },
  { label: '90 days', value: 90 },
  { label: 'All time', value: null },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-lg text-xs">
      <p className="text-gray-500 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: {formatNumber(p.value)}
        </p>
      ))}
    </div>
  )
}

export default function StockMovementChart() {
  const [materials, setMaterials] = useState([])
  const [selectedId, setSelectedId] = useState('')
  const [days, setDays] = useState(30)
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    getMaterials().then(r => {
      const list = r.data.data
      setMaterials(list)
      if (list.length > 0) setSelectedId(String(list[0].id))
    }).catch(console.error)
  }, [])

  useEffect(() => {
    if (!selectedId) return
    setLoading(true)
    getStockHistory(selectedId, days)
      .then(r => {
        const points = r.data.data?.stockHistory || []
        setData(points.map(p => ({
          label: new Date(p.date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }),
          stock: Number(p.runningStock),
          change: Number(p.quantityChange),
          type: p.type,
        })))
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [selectedId, days])

  const selectedMaterial = materials.find(m => String(m.id) === selectedId)

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div>
          <h3 className="text-sm font-semibold text-gray-800">Stock Movement</h3>
          <p className="text-xs text-gray-400 mt-0.5">Running stock level over time</p>
        </div>
        <div className="flex gap-2">
          <select
            value={selectedId}
            onChange={e => setSelectedId(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            {materials.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <select
            value={days ?? ''}
            onChange={e => setDays(e.target.value ? Number(e.target.value) : null)}
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            {DAYS_OPTIONS.map(o => <option key={o.label} value={o.value ?? ''}>{o.label}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="h-48 flex items-center justify-center text-gray-400 text-sm">Loading...</div>
      ) : data.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center text-gray-400">
          <span className="text-3xl mb-2">📦</span>
          <p className="text-sm">No stock movement yet</p>
          <p className="text-xs mt-1">Record a purchase or sale for <strong>{selectedMaterial?.name}</strong></p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="stockGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#16a34a" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#9ca3af' }} />
            <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} width={45} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone" dataKey="stock" name="Stock Level"
              stroke="#16a34a" strokeWidth={2}
              fill="url(#stockGrad)"
              dot={{ r: 3, fill: '#16a34a' }}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
