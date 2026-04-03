import { useEffect, useState } from "react"
import Layout from "../components/Layout"
import Modal from "../components/Modal"
import Table from "../components/Table"
import MaterialCombobox from "../components/MaterialCombobox"
import { getPurchases, createPurchase, updatePurchase, voidPurchase } from "../api/purchases"
import { getMaterials, findOrCreateMaterial } from "../api/materials"
import { formatCurrency, formatDate } from "../utils/format"

const emptyItem = () => ({ option: null, quantity: "", buyingPrice: "" })

export default function Buy() {
  const [purchases, setPurchases] = useState([])
  const [dbMaterials, setDbMaterials] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ sellerName: "", purchaseDate: "", notes: "", items: [emptyItem()] })
  const [saving, setSaving] = useState(false)
  const [serverError, setServerError] = useState("")

  const loadPurchases = () => {
    setLoading(true)
    getPurchases().then(r => setPurchases(r.data.data)).catch(console.error).finally(() => setLoading(false))
  }
  const loadMaterials = () => {
    getMaterials().then(r => setDbMaterials(r.data.data.filter(m => m.status === "ACTIVE"))).catch(console.error)
  }

  useEffect(() => { loadPurchases(); loadMaterials() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm({ sellerName: "", purchaseDate: new Date().toISOString().split("T")[0], notes: "", items: [emptyItem()] })
    setServerError(""); setShowModal(true)
  }

  const openEdit = (p) => {
    setEditing(p)
    setForm({
      sellerName: p.sellerName, purchaseDate: p.purchaseDate, notes: p.notes || "",
      items: p.items.map(i => ({ option: { id: i.materialId, name: i.materialName, unit: i.unit }, quantity: String(i.quantity), buyingPrice: String(i.buyingPrice) }))
    })
    setServerError(""); setShowModal(true)
  }

  const addItem = () => setForm(f => ({ ...f, items: [...f.items, emptyItem()] }))
  const removeItem = (idx) => setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }))
  const updateItem = (idx, field, val) => setForm(f => ({ ...f, items: f.items.map((item, i) => i === idx ? { ...item, [field]: val } : item) }))

  const isAlreadySelected = (name, currentIdx) =>
    form.items.some((item, i) => i !== currentIdx && item.option?.name?.toLowerCase() === name?.toLowerCase())

  const handleMaterialSelect = (idx, option) => {
    if (option && isAlreadySelected(option.name, idx)) { setServerError(`"${option.name}" is already added.`); return }
    setServerError("")
    updateItem(idx, "option", option)
    // Auto-fill buying price from default price if field is empty
    if (option?.defaultPrice) {
      setForm(f => ({
        ...f,
        items: f.items.map((item, i) =>
          i === idx && !item.buyingPrice
            ? { ...item, option, buyingPrice: String(option.defaultPrice) }
            : i === idx ? { ...item, option } : item
        )
      }))
    }
  }

  const total = form.items.reduce((sum, i) => sum + (parseFloat(i.quantity) || 0) * (parseFloat(i.buyingPrice) || 0), 0)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.sellerName.trim() || !form.purchaseDate) { setServerError("Seller name and date are required"); return }
    if (form.items.some(i => !i.option || !i.quantity || !i.buyingPrice)) { setServerError("All item fields are required"); return }
    setSaving(true); setServerError("")
    try {
      const resolvedItems = await Promise.all(form.items.map(async (item) => {
        let materialId = item.option.id
        if (!materialId) {
          const res = await findOrCreateMaterial({ name: item.option.name, unit: item.option.unit || "kg", category: item.option.category || "General" })
          materialId = res.data.data.id
        }
        return { materialId: Number(materialId), quantity: item.quantity, buyingPrice: item.buyingPrice }
      }))
      const payload = { sellerName: form.sellerName, purchaseDate: form.purchaseDate, notes: form.notes, items: resolvedItems }
      editing ? await updatePurchase(editing.id, payload) : await createPurchase(payload)
      setShowModal(false); loadPurchases(); loadMaterials()
    } catch (err) {
      setServerError(err.response?.data?.message || "Failed to save purchase")
    } finally { setSaving(false) }
  }

  const handleVoid = async (id) => {
    if (!confirm("Void this purchase? Stock will be reversed.")) return
    await voidPurchase(id); loadPurchases()
  }

  const columns = [
    { key: "id", label: "#", render: r => <span className="text-gray-400 text-xs">#{r.id}</span> },
    { key: "sellerName", label: "Seller", render: r => <span className="font-medium text-gray-800">{r.sellerName}</span> },
    { key: "purchaseDate", label: "Date", render: r => formatDate(r.purchaseDate) },
    { key: "items", label: "Materials", render: r => <span className="text-gray-500 text-xs">{r.items?.map(i => i.materialName).join(", ")}</span> },
    { key: "totalAmount", label: "Total", render: r => <span className="font-semibold text-blue-700">{formatCurrency(r.totalAmount)}</span> },
    { key: "status", label: "Status", render: r => (
      <span className={`text-xs px-2 py-1 rounded-full ${r.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>{r.status}</span>
    )},
    { key: "actions", label: "", render: r => r.status === "ACTIVE" && (
      <div className="flex gap-2">
        <button onClick={() => openEdit(r)} className="text-xs text-blue-600 hover:underline">Edit</button>
        <button onClick={() => handleVoid(r.id)} className="text-xs text-red-500 hover:underline">Void</button>
      </div>
    )},
  ]

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Purchases</h2>
            <p className="text-sm text-gray-500 mt-0.5">Record scrap material purchases</p>
          </div>
          <button onClick={openCreate} className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
            + New Purchase
          </button>
        </div>
        {loading ? <div className="text-center py-12 text-gray-400">Loading...</div>
          : <Table columns={columns} data={purchases} emptyMessage="No purchases yet" />}
      </div>

      {showModal && (
        <Modal title={editing ? "Edit Purchase" : "New Purchase"} onClose={() => setShowModal(false)} size="xl">
          {serverError && <div className="bg-red-50 text-red-600 text-sm px-4 py-2 rounded-lg mb-4">{serverError}</div>}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Seller Name *</label>
                <input value={form.sellerName} onChange={e => setForm({ ...form, sellerName: e.target.value })}
                  placeholder="e.g. Juan dela Cruz"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Date *</label>
                <input type="date" value={form.purchaseDate} onChange={e => setForm({ ...form, purchaseDate: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-gray-600">Materials * <span className="font-normal text-gray-400">(search or pick from quick list)</span></label>
                <button type="button" onClick={addItem} className="text-xs text-green-600 font-medium border border-green-200 px-2 py-1 rounded-lg hover:bg-green-50 transition">+ Add Row</button>
              </div>
              <div className="grid grid-cols-12 gap-2 mb-1 px-1">
                <div className="col-span-5 text-xs text-gray-400">Material</div>
                <div className="col-span-3 text-xs text-gray-400">Quantity</div>
                <div className="col-span-3 text-xs text-gray-400">Price / unit</div>
                <div className="col-span-1" />
              </div>
              <div className="space-y-3">
                {form.items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-start">
                    <div className="col-span-5">
                      <MaterialCombobox dbMaterials={dbMaterials} value={item.option} onChange={opt => handleMaterialSelect(idx, opt)} placeholder="Search material..." />
                      {item.option && (
                        <p className="text-xs text-gray-400 mt-0.5 pl-1">
                          {item.option.category} · <strong>{item.option.unit}</strong>
                          {!item.option.id && <span className="ml-1 text-amber-500"> · will be auto-created</span>}
                        </p>
                      )}
                    </div>
                    <div className="col-span-3">
                      <input type="number" step="0.01" min="0.01" placeholder={`Qty (${item.option?.unit || "unit"})`}
                        value={item.quantity} onChange={e => updateItem(idx, "quantity", e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                    </div>
                    <div className="col-span-3">
                      <input type="number" step="0.01" min="0.01" placeholder="Price/unit"
                        value={item.buyingPrice} onChange={e => updateItem(idx, "buyingPrice", e.target.value)}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
                      {item.quantity && item.buyingPrice && (
                        <p className="text-xs text-gray-400 mt-0.5 pl-1">= {formatCurrency(parseFloat(item.quantity) * parseFloat(item.buyingPrice))}</p>
                      )}
                    </div>
                    <div className="col-span-1 flex items-center justify-center pt-2">
                      {form.items.length > 1 && (
                        <button type="button" onClick={() => removeItem(idx)} className="text-red-400 hover:text-red-600 text-xl leading-none">x</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between bg-green-50 border border-green-100 rounded-lg px-4 py-3">
              <span className="text-sm font-medium text-gray-700">Total Amount</span>
              <span className="text-lg font-bold text-green-700">{formatCurrency(total)}</span>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2}
                placeholder="Optional notes..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={saving} className="px-4 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-60 transition">
                {saving ? "Saving..." : editing ? "Update Purchase" : "Create Purchase"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  )
}
