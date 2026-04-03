import { useEffect, useState } from "react"
import Layout from "../components/Layout"
import Modal from "../components/Modal"
import Table from "../components/Table"
import { getMaterials, createMaterial, updateMaterial, updateMaterialPrice, deleteMaterial, getCategories } from "../api/materials"
import { formatCurrency, formatNumber, stockStatusColor, stockStatusLabel } from "../utils/format"

const UNITS = ["kg", "pcs", "ton", "liter", "meter", "box"]
const DEFAULT_CATEGORIES = ["Plastic", "Metal", "Paper", "Glass", "Electronic", "Rubber", "Other"]

const emptyForm = {
  name: "", category: "", unit: "kg", description: "",
  defaultPrice: "", currentStock: "0", minStockLevel: "0",
  maxStockLevel: "", imageUrl: "", status: "ACTIVE"
}

export default function Materials() {
  const [materials, setMaterials] = useState([])
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filterCat, setFilterCat] = useState("")
  const [sortStock, setSortStock] = useState(false)

  // Edit modal
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState("")

  // Price modal
  const [showPriceModal, setShowPriceModal] = useState(false)
  const [priceTarget, setPriceTarget] = useState(null)
  const [newPrice, setNewPrice] = useState("")
  const [priceError, setPriceError] = useState("")
  const [priceSaving, setPriceSaving] = useState(false)

  const load = () => {
    setLoading(true)
    getMaterials({ name: search || undefined, category: filterCat || undefined })
      .then(res => setMaterials(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [search, filterCat])
  useEffect(() => {
    getCategories().then(res => { if (res.data.data?.length) setCategories(res.data.data) }).catch(() => {})
  }, [])

  const displayed = sortStock
    ? [...materials].sort((a, b) => Number(b.currentStock) - Number(a.currentStock))
    : materials

  // ── Edit / Create ──────────────────────────────────────────────
  const openCreate = () => {
    setEditing(null); setForm(emptyForm); setErrors({}); setServerError(""); setShowModal(true)
  }
  const openEdit = (m) => {
    setEditing(m)
    setForm({
      name: m.name, category: m.category, unit: m.unit,
      description: m.description || "", defaultPrice: m.defaultPrice,
      currentStock: m.currentStock, minStockLevel: m.minStockLevel,
      maxStockLevel: m.maxStockLevel || "", imageUrl: m.imageUrl || "",
      status: m.status
    })
    setErrors({}); setServerError(""); setShowModal(true)
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = "Required"
    if (!form.category.trim()) e.category = "Required"
    if (!form.defaultPrice || Number(form.defaultPrice) <= 0) e.defaultPrice = "Must be > 0"
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setSaving(true)
    try {
      editing ? await updateMaterial(editing.id, form) : await createMaterial(form)
      setShowModal(false); load()
    } catch (err) {
      setServerError(err.response?.data?.message || "Failed to save")
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm("Delete this material?")) return
    await deleteMaterial(id); load()
  }

  // ── Update Price ───────────────────────────────────────────────
  const openPriceModal = (m) => {
    setPriceTarget(m); setNewPrice(String(m.defaultPrice)); setPriceError(""); setShowPriceModal(true)
  }

  const handlePriceSubmit = async (e) => {
    e.preventDefault()
    if (!newPrice || Number(newPrice) <= 0) { setPriceError("Price must be greater than 0"); return }
    setPriceSaving(true)
    try {
      await updateMaterialPrice(priceTarget.id, Number(newPrice))
      setShowPriceModal(false); load()
    } catch (err) {
      setPriceError(err.response?.data?.message || "Failed to update price")
    } finally { setPriceSaving(false) }
  }

  // ── Table columns ──────────────────────────────────────────────
  const columns = [
    { key: "name", label: "Name", render: r => <span className="font-medium text-gray-800">{r.name}</span> },
    { key: "category", label: "Category", render: r => (
      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{r.category}</span>
    )},
    { key: "unit", label: "Unit", render: r => <span className="text-gray-500">{r.unit}</span> },
    { key: "defaultPrice", label: "Default Price", render: r => (
      <span className="font-semibold text-gray-800">{formatCurrency(r.defaultPrice)}</span>
    )},
    { key: "currentStock", label: "Stock", render: r => (
      <span className="font-medium">{formatNumber(r.currentStock)} {r.unit}</span>
    )},
    { key: "stockStatus", label: "Stock Status", render: r => (
      <span className={`text-xs px-2 py-1 rounded-full font-medium ${stockStatusColor(r.stockStatus)}`}>
        {stockStatusLabel(r.stockStatus)}
      </span>
    )},
    { key: "status", label: "Active", render: r => (
      <span className={`text-xs px-2 py-1 rounded-full ${r.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
        {r.status}
      </span>
    )},
    { key: "actions", label: "", render: r => (
      <div className="flex gap-2 whitespace-nowrap">
        <button onClick={() => openPriceModal(r)}
          className="text-xs text-amber-600 hover:text-amber-700 border border-amber-200 px-2 py-1 rounded-lg hover:bg-amber-50 transition">
          Update Price
        </button>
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
            <h2 className="text-xl font-bold text-gray-800">Materials</h2>
            <p className="text-sm text-gray-500 mt-0.5">Master list of scrap materials</p>
          </div>
          <button onClick={openCreate}
            className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
            + Add Material
          </button>
        </div>

        {/* Info banner */}
        <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 mb-5 flex items-start gap-3">
          <span className="text-amber-500 text-lg mt-0.5">💡</span>
          <p className="text-xs text-amber-700">
            <strong>Default Price</strong> is a reference price used for quick-fill in the Buy module.
            Actual profit is always calculated from the <strong>actual buying price</strong> entered per transaction.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-5">
          <input type="text" placeholder="Search by name..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 w-56" />
          <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button onClick={() => setSortStock(s => !s)}
            className={`text-sm px-3 py-2 rounded-lg border transition ${sortStock ? "bg-green-50 border-green-300 text-green-700" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
            {sortStock ? "↓ Stock: High to Low" : "Sort by Stock"}
          </button>
          <span className="ml-auto text-xs text-gray-400 self-center">{displayed.length} material(s)</span>
        </div>

        {loading ? <div className="text-center py-12 text-gray-400">Loading...</div>
          : <Table columns={columns} data={displayed} emptyMessage="No materials found" />}
      </div>

      {/* ── Edit / Create Modal ── */}
      {showModal && (
        <Modal title={editing ? "Edit Material" : "Add Material"} onClose={() => setShowModal(false)} size="lg">
          {serverError && <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-lg mb-4">{serverError}</div>}
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-medium text-gray-600 mb-1">Name *</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.name ? "border-red-400" : "border-gray-200"}`} />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Category *</label>
              <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.category ? "border-red-400" : "border-gray-200"}`}>
                <option value="">Select...</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Unit *</label>
              <select value={form.unit} onChange={e => setForm({...form, unit: e.target.value})}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500">
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Default Price * <span className="font-normal text-gray-400">(reference only)</span>
              </label>
              <input type="number" step="0.01" value={form.defaultPrice} onChange={e => setForm({...form, defaultPrice: e.target.value})}
                className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.defaultPrice ? "border-red-400" : "border-gray-200"}`} />
              {errors.defaultPrice && <p className="text-red-500 text-xs mt-1">{errors.defaultPrice}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Current Stock</label>
              <input type="number" step="0.01" value={form.currentStock} onChange={e => setForm({...form, currentStock: e.target.value})}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Min Stock Level</label>
              <input type="number" step="0.01" value={form.minStockLevel} onChange={e => setForm({...form, minStockLevel: e.target.value})}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Max Stock Level</label>
              <input type="number" step="0.01" value={form.maxStockLevel} onChange={e => setForm({...form, maxStockLevel: e.target.value})}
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
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div className="col-span-2 flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={saving}
                className="px-4 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-60">
                {saving ? "Saving..." : editing ? "Update" : "Create"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ── Update Price Modal ── */}
      {showPriceModal && priceTarget && (
        <Modal title="Update Default Price" onClose={() => setShowPriceModal(false)} size="sm">
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm font-semibold text-gray-800">{priceTarget.name}</p>
            <p className="text-xs text-gray-500 mt-0.5">{priceTarget.category} · {priceTarget.unit}</p>
            <p className="text-xs text-gray-400 mt-1">Current price: <strong>{formatCurrency(priceTarget.defaultPrice)}</strong></p>
          </div>
          <div className="bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-4">
            <p className="text-xs text-amber-700">This is a reference price only. Actual buying price can be overridden per transaction in the Buy module.</p>
          </div>
          <form onSubmit={handlePriceSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">New Default Price *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">₱</span>
                <input
                  type="number" step="0.01" min="0.01" autoFocus
                  value={newPrice} onChange={e => { setNewPrice(e.target.value); setPriceError("") }}
                  className={`w-full border rounded-lg pl-7 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 ${priceError ? "border-red-400" : "border-gray-200"}`}
                />
              </div>
              {priceError && <p className="text-red-500 text-xs mt-1">{priceError}</p>}
            </div>
            <div className="flex justify-end gap-3 pt-1">
              <button type="button" onClick={() => setShowPriceModal(false)}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={priceSaving}
                className="px-4 py-2 text-sm bg-amber-500 hover:bg-amber-600 text-white rounded-lg disabled:opacity-60">
                {priceSaving ? "Saving..." : "Update Price"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  )
}