import { useEffect, useState, useCallback } from "react"
import Layout from "../components/Layout"
import StatCard from "../components/StatCard"
import PriceHistoryChart from "../components/PriceHistoryChart"
import StockMovementChart from "../components/StockMovementChart"
import { getDashboard } from "../api/reports"
import { formatCurrency, formatDate, formatNumber, stockStatusColor, stockStatusLabel } from "../utils/format"

const POLL_INTERVAL = 30000 // 30s auto-refresh

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(null)

  const load = useCallback(() => {
    getDashboard()
      .then(res => { setData(res.data.data); setLastUpdated(new Date()) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    load()
    const interval = setInterval(load, POLL_INTERVAL)
    return () => clearInterval(interval)
  }, [load])

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center h-64 text-gray-400">Loading dashboard...</div>
    </Layout>
  )

  return (
    <Layout>
      <div className="p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Dashboard</h2>
            <p className="text-sm text-gray-500 mt-0.5">Business intelligence overview</p>
          </div>
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-xs text-gray-400">
                Updated {lastUpdated.toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" })}
              </span>
            )}
            <button onClick={load}
              className="text-xs border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition">
              Refresh
            </button>
          </div>
        </div>

        {/* Financial Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <StatCard label="Total Sales" value={formatCurrency(data?.totalSales)} icon="💰" color="green" />
          <StatCard label="Total Purchases" value={formatCurrency(data?.totalPurchases)} icon="🛒" color="blue" />
          <StatCard label="Total Expenses" value={formatCurrency(data?.totalExpenses)} icon="📋" color="red" />
          <StatCard label="Net Profit" value={formatCurrency(data?.netProfit)} icon="📈"
            color={Number(data?.netProfit) >= 0 ? "green" : "red"} />
          <StatCard label="Net Margin" value={`${data?.netMargin ?? 0}%`} icon="%" color="purple" />
        </div>

        {/* Inventory Summary */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <p className="text-2xl font-bold text-gray-800">{data?.totalMaterials ?? 0}</p>
            <p className="text-xs text-gray-500 mt-1">Total Materials</p>
          </div>
          <div className="bg-green-50 rounded-xl border border-green-100 p-4 text-center">
            <p className="text-2xl font-bold text-green-700">{data?.inStockCount ?? 0}</p>
            <p className="text-xs text-green-600 mt-1">In Stock</p>
          </div>
          <div className="bg-yellow-50 rounded-xl border border-yellow-100 p-4 text-center">
            <p className="text-2xl font-bold text-yellow-700">{data?.lowStockCount ?? 0}</p>
            <p className="text-xs text-yellow-600 mt-1">Low Stock</p>
          </div>
          <div className="bg-red-50 rounded-xl border border-red-100 p-4 text-center">
            <p className="text-2xl font-bold text-red-700">{data?.outOfStockCount ?? 0}</p>
            <p className="text-xs text-red-600 mt-1">Out of Stock</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <PriceHistoryChart />
          <StockMovementChart />
        </div>

        {/* Top / Bottom Stock */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Top 5 Highest Stock</h3>
            {data?.topStockMaterials?.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No data</p>
            ) : (
              <div className="space-y-2">
                {data?.topStockMaterials?.map(m => (
                  <div key={m.id} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{m.name}</p>
                      <p className="text-xs text-gray-400">{m.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-700">{formatNumber(m.currentStock)} {m.unit}</p>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${stockStatusColor(m.stockStatus)}`}>
                        {stockStatusLabel(m.stockStatus)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Top 5 Lowest Stock</h3>
            {data?.bottomStockMaterials?.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No data</p>
            ) : (
              <div className="space-y-2">
                {data?.bottomStockMaterials?.map(m => (
                  <div key={m.id} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{m.name}</p>
                      <p className="text-xs text-gray-400">{m.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-700">{formatNumber(m.currentStock)} {m.unit}</p>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${stockStatusColor(m.stockStatus)}`}>
                        {stockStatusLabel(m.stockStatus)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Sales */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Recent Sales</h3>
            {data?.recentSales?.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No sales yet</p>
            ) : (
              <div className="space-y-2">
                {data?.recentSales?.map(s => (
                  <div key={s.id} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{s.buyerName}</p>
                      <p className="text-xs text-gray-400">{formatDate(s.saleDate)}</p>
                    </div>
                    <span className="text-sm font-semibold text-green-700">{formatCurrency(s.totalAmount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Purchases */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Recent Purchases</h3>
            {data?.recentPurchases?.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No purchases yet</p>
            ) : (
              <div className="space-y-2">
                {data?.recentPurchases?.map(p => (
                  <div key={p.id} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{p.sellerName}</p>
                      <p className="text-xs text-gray-400">{formatDate(p.purchaseDate)}</p>
                    </div>
                    <span className="text-sm font-semibold text-blue-700">{formatCurrency(p.totalAmount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Expenses */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Recent Expenses</h3>
            {data?.recentExpenses?.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">No expenses yet</p>
            ) : (
              <div className="space-y-2">
                {data?.recentExpenses?.map(e => (
                  <div key={e.id} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{e.description}</p>
                      <p className="text-xs text-gray-400">{e.category} · {formatDate(e.expenseDate)}</p>
                    </div>
                    <span className="text-sm font-semibold text-red-600">{formatCurrency(e.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Low Stock Alerts */}
        {data?.lowStockMaterials?.length > 0 && (
          <div className="bg-white rounded-xl border border-yellow-200 p-5 mt-6">
            <h3 className="text-sm font-semibold text-yellow-700 mb-3">⚠️ Stock Alerts ({data.lowStockMaterials.length})</h3>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {data.lowStockMaterials.map(m => (
                <div key={m.id} className="border border-gray-100 rounded-lg p-3">
                  <p className="text-sm font-medium text-gray-800 truncate">{m.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatNumber(m.currentStock)} {m.unit}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${stockStatusColor(m.stockStatus)}`}>
                    {stockStatusLabel(m.stockStatus)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}