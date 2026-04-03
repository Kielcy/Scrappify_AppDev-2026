import { useEffect, useState } from 'react'
import Layout from '../components/Layout'
import Modal from '../components/Modal'
import Table from '../components/Table'
import { getExpenses, createExpense, updateExpense, deleteExpense } from '../api/expenses'
import { formatCurrency, formatDate } from '../utils/format'

const CATEGORIES = ['Utilities', 'Transport', 'Labor', 'Maintenance', 'Rent', 'Supplies', 'Other']
const emptyForm = { category: '', description: '', amount: '', expenseDate: '' }

export default function Expenses() {
  const [expenses, setExpenses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState('')

  const load = () => {
    setLoading(true)
    getExpenses().then(r => setExpenses(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, expenseDate: new Date().toISOString().split('T')[0] })
    setErrors({}); setServerError(''); setShowModal(true)
  }

  const openEdit = (e) => {
    setEditing(e)
    setForm({ category: e.category, description: e.description, amount: e.amount, expenseDate: e.expenseDate })
    setErrors({}); setServerError(''); setShowModal(true)
  }

  const validate = () => {
    const errs = {}
    if (!form.category) errs.category = 'Required'
    if (!form.description.trim()) errs.description = 'Required'
    if (!form.amount || Number(form.amount) <= 0) errs.amount = 'Must be > 0'
    if (!form.expenseDate) errs.expenseDate = 'Required'
    return errs
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setSaving(true)
    try {
      editing ? await updateExpense(editing.id, form) : await createExpense(form)
      setShowModal(false); load()
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to save')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return
    await deleteExpense(id); load()
  }

  const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0)

  const columns = [
    { key: 'expenseDate', label: 'Date', render: r => formatDate(r.expenseDate) },
    { key: 'category', label: 'Category', render: r => (
      <span className="text-xs bg-orange-50 text-orange-700 px-2 py-1 rounded-full">{r.category}</span>
    )},
    { key: 'description', label: 'Description', render: r => <span className="text-gray-700">{r.description}</span> },
    { key: 'amount', label: 'Amount', render: r => <span className="font-semibold text-red-600">{formatCurrency(r.amount)}</span> },
    { key: 'actions', label: '', render: r => (
      <div className="flex gap-2">
        <button onClick={() => openEdit(r)} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={() => handleDelete(r.id)} className="text-xs text-red-500 hover:underline">Delete</button>
      </div>
    )},
  ]

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Expenses</h2>
            <p className="text-sm text-gray-500 mt-0.5">Track business expenses</p>
          </div>
          <button onClick={openCreate} className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
            + Add Expense
          </button>
        </div>

        <div className="bg-red-50 border border-red-100 rounded-xl px-5 py-4 mb-6 flex items-center justify-between">
          <span className="text-sm text-red-700 font-medium">Total Expenses (All Time)</span>
          <span className="text-xl font-bold text-red-700">{formatCurrency(total)}</span>
        </div>

        {loading ? <div className="text-center py-12 text-gray-400">Loading...</div>
          : <Table columns={columns} data={expenses} emptyMessage="No expenses recorded" />}
      </div>

      {showModal && (
        <Modal title={editing ? 'Edit Expense' : 'Add Expense'} onClose={() => setShowModal(false)}>
          {serverError && <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-lg mb-4">{serverError}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Category *</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.category ? 'border-red-400' : 'border-gray-200'}`}>
                <option value="">Select category...</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Description *</label>
              <input value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.description ? 'border-red-400' : 'border-gray-200'}`} />
              {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Amount *</label>
                <input type="number" step="0.01" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})}
                  className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.amount ? 'border-red-400' : 'border-gray-200'}`} />
                {errors.amount && <p className="text-red-500 text-xs mt-1">{errors.amount}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date *</label>
                <input type="date" value={form.expenseDate} onChange={e => setForm({...form, expenseDate: e.target.value})}
                  className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.expenseDate ? 'border-red-400' : 'border-gray-200'}`} />
                {errors.expenseDate && <p className="text-red-500 text-xs mt-1">{errors.expenseDate}</p>}
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={saving}
                className="px-4 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-60">
                {saving ? 'Saving...' : editing ? 'Update' : 'Add'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  )
}
