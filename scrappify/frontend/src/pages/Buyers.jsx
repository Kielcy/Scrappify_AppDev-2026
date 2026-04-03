import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import Modal from '../components/Modal'
import Table from '../components/Table'
import { getBuyers, createBuyer, updateBuyer, deactivateBuyer, deleteBuyer } from '../api/buyers'
import { formatDate } from '../utils/format'

const emptyForm = { name: '', phone: '', email: '', address: '', status: 'ACTIVE' }

export default function Buyers() {
  const [buyers, setBuyers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  const load = () => {
    setLoading(true)
    getBuyers().then(res => setBuyers(res.data.data)).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(emptyForm); setErrors({}); setServerError(''); setShowModal(true) }
  const openEdit = (b) => {
    setEditing(b)
    setForm({ name: b.name, phone: b.phone || '', email: b.email || '', address: b.address || '', status: b.status })
    setErrors({}); setServerError(''); setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) { setErrors({ name: 'Required' }); return }
    setSaving(true)
    try {
      editing ? await updateBuyer(editing.id, form) : await createBuyer(form)
      setShowModal(false); load()
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to save')
    } finally { setSaving(false) }
  }

  const handleDeactivate = async (id) => {
    if (!confirm('Deactivate this buyer?')) return
    await deactivateBuyer(id); load()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this buyer?')) return
    await deleteBuyer(id); load()
  }

  const columns = [
    { key: 'name', label: 'Name', render: r => <span className="font-medium text-gray-800">{r.name}</span> },
    { key: 'phone', label: 'Phone', render: r => r.phone || '—' },
    { key: 'email', label: 'Email', render: r => r.email || '—' },
    { key: 'address', label: 'Address', render: r => r.address || '—' },
    { key: 'createdAt', label: 'Added', render: r => formatDate(r.createdAt) },
    { key: 'status', label: 'Status', render: r => (
      <span className={`text-xs px-2 py-1 rounded-full font-medium ${r.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
        {r.status}
      </span>
    )},
    { key: 'actions', label: '', render: r => (
      <div className="flex gap-2">
        <button onClick={() => openEdit(r)} className="text-xs text-blue-600 hover:underline">Edit</button>
        {r.status === 'ACTIVE' && (
          <button onClick={() => handleDeactivate(r.id)} className="text-xs text-yellow-600 hover:underline">Deactivate</button>
        )}
        <button onClick={() => handleDelete(r.id)} className="text-xs text-red-500 hover:underline">Delete</button>
      </div>
    )},
  ]

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Buyers</h2>
            <p className="text-sm text-gray-500 mt-0.5">Manage your buyer directory</p>
          </div>
          <button onClick={openCreate} className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
            + Add Buyer
          </button>
        </div>

        {loading ? <div className="text-center py-12 text-gray-400">Loading...</div>
          : <Table columns={columns} data={buyers} emptyMessage="No buyers found" />}
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Buyer' : 'Add Buyer'} onClose={() => setShowModal(false)}>
          {serverError && <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-lg mb-4">{serverError}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Name *</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.name ? 'border-red-400' : 'border-gray-200'}`} />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Address</label>
              <input value={form.address} onChange={e => setForm({...form, address: e.target.value})}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={saving}
                className="px-4 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-60">
                {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  )
}
