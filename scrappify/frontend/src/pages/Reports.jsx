import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import StatCard from '../components/StatCard'
import { getReport } from '../api/reports'
import { formatCurrency, formatDate } from '../utils/format'

const TYPES = ['DAILY', 'WEEKLY', 'MONTHLY', 'CUSTOM']

export default function Reports() {
  const navigate = useNavigate()
  const [type, setType] = useState('MONTHLY')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)

  const load = () => {
    setLoading(true)
    getReport(type, type === 'CUSTOM' ? from : undefined, type === 'CUSTOM' ? to : undefined)
      .then(r => setReport(r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { if (type !== 'CUSTOM') load() }, [type])

  const handlePrint = () => {
    const params = new URLSearchParams({ type, from: report?.fromDate, to: report?.toDate })
    navigate(`/print-report?${params}`)
  }

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Reports</h2>
            <p className="text-sm text-gray-500 mt-0.5">Financial summary and analytics</p>
          </div>
          {report && (
            <button onClick={handlePrint}
              className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition flex items-center gap-2">
              🖨️ Print Report
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          {TYPES.map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`text-sm px-4 py-2 rounded-lg border font-medium transition ${type === t ? 'bg-green-600 text-white border-green-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
              {t}
            </button>
          ))}
          {type === 'CUSTOM' && (
            <>
              <input type="date" value={from} onChange={e => setFrom(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              <input type="date" value={to} onChange={e => setTo(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500" />
              <button onClick={load} className="bg-green-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-green-700">
                Generate
              </button>
            </>
          )}
        </div>

        {loading && <div className="text-center py-12 text-gray-400">Generating report...</div>}

        {report && !loading && (
          <>
            <p className="text-xs text-gray-400 mb-4">
              Period: {formatDate(report.fromDate)} — {formatDate(report.toDate)}
            </p>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
              <StatCard label="Total Sales" value={formatCurrency(report.totalSales)} icon="💰" color="green" />
              <StatCard label="Total Purchases" value={formatCurrency(report.totalPurchases)} icon="🛒" color="blue" />
              <StatCard label="Total Expenses" value={formatCurrency(report.totalExpenses)} icon="📋" color="red" />
              <StatCard label="Net Profit" value={formatCurrency(report.netProfit)} icon="📈" color={report.netProfit >= 0 ? 'green' : 'red'} />
              <StatCard label="Net Margin" value={`${report.netMargin}%`} icon="%" color="purple" />
            </div>

            {/* Sales Table */}
            <div className="bg-white rounded-xl border border-gray-200 mb-6">
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-700">Sales ({report.sales?.length})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="bg-gray-50 text-xs text-gray-500">
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Buyer</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                  </tr></thead>
                  <tbody className="divide-y divide-gray-50">
                    {report.sales?.length === 0 ? (
                      <tr><td colSpan={3} className="px-4 py-6 text-center text-gray-400">No sales in this period</td></tr>
                    ) : report.sales?.map(s => (
                      <tr key={s.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-500">{formatDate(s.saleDate)}</td>
                        <td className="px-4 py-3 font-medium text-gray-800">{s.buyerName}</td>
                        <td className="px-4 py-3 text-right font-semibold text-green-700">{formatCurrency(s.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Purchases Table */}
            <div className="bg-white rounded-xl border border-gray-200 mb-6">
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-700">Purchases ({report.purchases?.length})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="bg-gray-50 text-xs text-gray-500">
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Seller</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                  </tr></thead>
                  <tbody className="divide-y divide-gray-50">
                    {report.purchases?.length === 0 ? (
                      <tr><td colSpan={3} className="px-4 py-6 text-center text-gray-400">No purchases in this period</td></tr>
                    ) : report.purchases?.map(p => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-500">{formatDate(p.purchaseDate)}</td>
                        <td className="px-4 py-3 font-medium text-gray-800">{p.sellerName}</td>
                        <td className="px-4 py-3 text-right font-semibold text-blue-700">{formatCurrency(p.totalAmount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Expenses Table */}
            <div className="bg-white rounded-xl border border-gray-200">
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-700">Expenses ({report.expenses?.length})</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="bg-gray-50 text-xs text-gray-500">
                    <th className="px-4 py-3 text-left">Date</th>
                    <th className="px-4 py-3 text-left">Category</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                  </tr></thead>
                  <tbody className="divide-y divide-gray-50">
                    {report.expenses?.length === 0 ? (
                      <tr><td colSpan={4} className="px-4 py-6 text-center text-gray-400">No expenses in this period</td></tr>
                    ) : report.expenses?.map(e => (
                      <tr key={e.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-gray-500">{formatDate(e.expenseDate)}</td>
                        <td className="px-4 py-3"><span className="text-xs bg-orange-50 text-orange-700 px-2 py-1 rounded-full">{e.category}</span></td>
                        <td className="px-4 py-3 text-gray-700">{e.description}</td>
                        <td className="px-4 py-3 text-right font-semibold text-red-600">{formatCurrency(e.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  )
}
