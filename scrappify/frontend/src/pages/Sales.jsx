import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import Modal from '../components/Modal'
import Table from '../components/Table'
import { getSales, createSale, voidSale } from '../api/sales'
import { getMaterials } from '../api/materials'
import { getActiveBuyers } from '../api/buyers'
import { formatCurrency, formatDate } from '../utils/format'

const emptyItem = { materialId: '', quantity: '', sellingPrice: '' }

export default function Sales() {
  const navigate = useNavigate()
  const [sales, setSales] = useState([])
  const [materials, setMaterials] = useState([])
  const [buyers, setBuyers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ buyerId: '', saleDate: '', notes: '', items: [{ ...emptyItem }] })
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  const load = () => {
    setLoading(true)
    getSales().then(r => setSales(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    getMaterials().then(r => setMaterials(r.data.data.filter(m => m.status === 'ACTIVE'))).catch(console.error)
    getActiveBuyers().then(r => setBuyers(r.data.data)).catch(console.error)
  }, [])

  const openCreate = () => {
    setForm({ buyerId: '', saleDate: new Date().toISOString().split('T')[0], notes: '', items: [{ ...emptyItem }] })
    setServerError(''); setShowModal(true)
  }

  const addItem = () => setForm(f => ({ ...f, items: [...f.items, { ...emptyItem }] }))
  const removeItem = (idx) => setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }))
  const updateItem = (idx, field, val) => setForm(f => ({
    ...f, items: f.items.map((item, i) => i === idx ? { ...item, [field]: val } : item)
  }))

  const total = form.items.reduce((sum, i) => {
    return sum + (parseFloat(i.quantity) || 0) * (parseFloat(i.sellingPrice) || 0)
  }, 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.buyerId) { setServerError('Please select a buyer'); return }
    if (!form.saleDate) { setServerError('Date is required'); return }
    if (form.items.some(i => !i.materialId || !i.quantity || !i.sellingPrice)) {
      setServerError('All item fields are required'); return
    }
    setSaving(true)
    try {
      const payload = { ...form, buyerId: Number(form.buyerId), items: form.items.map(i => ({ ...i, materialId: Number(i.materialId) })) }
      await createSale(payload)
      setShowModal(false); load()
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to save')
    } finally { setSaving(false) }
  }

  const handleVoid = async (id) => {
    if (!confirm('Void this sale? Stock will be restored.')) return
    await voidSale(id); load()
  }

  const columns = [
    { key: 'id', label: '#', render: r => <span className="text-gray-400 text-xs">#{r.id}</span> },
    { key: 'buyerName', label: 'Buyer', render: r => <span className="font-medium text-gray-800">{r.buyerName}</span> },
    { key: 'saleDate', label: 'Date', render: r => formatDate(r.saleDate) },
    { key: 'items', label: 'Items', render: r => <span className="text-gray-500">{r.items?.length} item(s)</span> },
    { key: 'totalAmount', label: 'Total', render: r => <span className="font-semibold text-green-700">{formatCurrency(r.totalAmount)}</span> },
    { key: 'status', label: 'Status', render: r => (
      <span className={`text-xs px-2 py-1 rounded-full ${r.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>{r.status}</span>
    )},
    { key: 'actions', label: '', render: r => (
      <button onClick={() => handleVoid(r.id)} className="text-xs text-red-500 hover:underline">Void</button>
    )},
  ]

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Sales</h2>
            <p className="text-sm text-gray-500 mt-0.5">Record scrap material sales</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => navigate('/buyers')} className="border border-green-600 text-green-700 text-sm font-medium px-4 py-2 rounded-lg hover:bg-green-50 transition">
              Manage Buyers
            </button>
            <button onClick={openCreate} className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
              + New Sale
            </button>
          </div>
        </div>

        {loading ? <div className="text-center py-12 text-gray-400">Loading...</div>
          : <Table columns={columns} data={sales} emptyMessage="No sales yet" />}
      </div>

      {showModal && (
        <Modal title="New Sale" onClose={() => setShowModal(false)} size="xl">
          {serverError && <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-lg mb-4">{serverError}</div>}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Buyer *</label>
                <div className="flex gap-2">
                  <select value={form.buyerId} onChange={e => setForm({...form, buyerId: e.target.value})}
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                    <option value="">Select buyer...</option>
                    {buyers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                  <button type="button" onClick={() => { setShowModal(false); navigate('/buyers') }}
                    className="text-xs text-green-600 border border-green-200 px-2 rounded-lg hover:bg-green-50 whitespace-nowrap">
                    + New
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date *</label>
                <input type="date" value={form.saleDate} onChange={e => setForm({...form, saleDate: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-gray-600">Items *</label>
                <button type="button" onClick={addItem} className="text-xs text-green-600 hover:underline">+ Add Item</button>
              </div>
              <div className="space-y-2">
                {form.items.map((item, idx) => {
                  const mat = materials.find(m => m.id === Number(item.materialId))
                  return (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <div className="col-span-5">
                        <select value={item.materialId} onChange={e => updateItem(idx, 'materialId', e.target.value)}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                          <option value="">Select material...</option>
                          {materials.map(m => (
                            <option key={m.id} value={m.id}>{m.name} (Stock: {m.currentStock} {m.unit})</option>
                          ))}
                        </select>
                      </div>
                      <div className="col-span-3">
                        <input type="number" step="0.01" placeholder="Qty" value={item.quantity}
                          onChange={e => updateItem(idx, 'quantity', e.target.value)}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                        {mat && <p className="text-xs text-gray-400 mt-0.5">Max: {mat.currentStock}</p>}
                      </div>
                      <div className="col-span-3">
                        <input type="number" step="0.01" placeholder="Price/unit" value={item.sellingPrice}
                          onChange={e => updateItem(idx, 'sellingPrice', e.target.value)}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      </div>
                      <div className="col-span-1 text-center">
                        {form.items.length > 1 && (
                          <button type="button" onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-600 text-lg leading-none">×</button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center justify-between bg-green-50 rounded-lg px-4 py-3">
              <span className="text-sm font-medium text-gray-700">Total Amount</span>
              <span className="text-lg font-bold text-green-700">{formatCurrency(total)}</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
              <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={saving}
                className="px-4 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-60">
                {saving ? 'Saving...' : 'Create Sale'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  )
}
