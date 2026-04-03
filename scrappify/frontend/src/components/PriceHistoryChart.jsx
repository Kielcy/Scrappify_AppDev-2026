import { useEffect, useState } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine
} from 'recharts'
import { getPriceHistory } from '../api/analytics'
import { getMaterials } from '../api/materials'
import { formatCurrency } from '../utils/format'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-lg text-xs">
      <p className="text-gray-500 mb-1">{new Date(label).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
      <p className="font-semibold text-green-700">{formatCurrency(payload[0].value)}</p>
    </div>
  )
}

export default function PriceHistoryChart() {
  const [materials, setMaterials] = useState([])
  const [selectedId, setSelectedId] = useState('')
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
    getPriceHistory(selectedId)
      .then(r => {
        const points = r.data.data?.priceHistory || []
        setData(points.map(p => ({
          date: p.date,
          price: Number(p.price),
          label: new Date(p.date).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
        })))
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [selectedId])

  const selectedMaterial = materials.find(m => String(m.id) === selectedId)

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-800">Price Trend</h3>
          <p className="text-xs text-gray-400 mt-0.5">Default price history per material</p>
        </div>
        <select
          value={selectedId}
          onChange={e => setSelectedId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          {materials.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="h-48 flex items-center justify-center text-gray-400 text-sm">Loading...</div>
      ) : data.length === 0 ? (
        <div className="h-48 flex flex-col items-center justify-center text-gray-400">
          <span className="text-3xl mb-2">📈</span>
          <p className="text-sm">No price history yet</p>
          <p className="text-xs mt-1">Update the price of <strong>{selectedMaterial?.name}</strong> to start tracking</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#9ca3af' }} />
            <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} tickFormatter={v => `₱${v}`} width={55} />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone" dataKey="price" stroke="#16a34a"
              strokeWidth={2} dot={{ r: 4, fill: '#16a34a' }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
