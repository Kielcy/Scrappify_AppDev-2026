import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getReport } from '../api/reports'
import { formatCurrency, formatDate } from '../utils/format'

export default function PrintReport() {
  const [params] = useSearchParams()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)

  const type = params.get('type') || 'MONTHLY'
  const from = params.get('from')
  const to = params.get('to')

  useEffect(() => {
    getReport(type, from, to)
      .then(r => { setReport(r.data.data); setTimeout(() => window.print(), 800) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-screen text-gray-400">Preparing report...</div>
  if (!report) return <div className="flex items-center justify-center h-screen text-red-500">Failed to load report</div>

  return (
    <div className="bg-white min-h-screen p-10 max-w-4xl mx-auto print:p-8 font-sans">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 pb-6 border-b-2 border-green-600">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">S</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Scrappify</h1>
              <p className="text-xs text-gray-500">Scrap Business Management System</p>
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-green-700">{report.reportType} REPORT</p>
          <p className="text-sm text-gray-500 mt-1">
            {formatDate(report.fromDate)} — {formatDate(report.toDate)}
          </p>
          <p className="text-xs text-gray-400 mt-1">Generated: {formatDate(new Date())}</p>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="mb-8">
        <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-4">Financial Summary</h2>
        <div className="grid grid-cols-5 gap-3">
          {[
            { label: 'Total Sales', value: formatCurrency(report.totalSales), color: 'border-green-400 bg-green-50' },
            { label: 'Total Purchases', value: formatCurrency(report.totalPurchases), color: 'border-blue-400 bg-blue-50' },
            { label: 'Total Expenses', value: formatCurrency(report.totalExpenses), color: 'border-red-400 bg-red-50' },
            { label: 'Net Profit', value: formatCurrency(report.netProfit), color: report.netProfit >= 0 ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50' },
            { label: 'Net Margin', value: `${report.netMargin}%`, color: 'border-purple-400 bg-purple-50' },
          ].map(card => (
            <div key={card.label} className={`border-l-4 rounded-r-lg p-3 ${card.color}`}>
              <p className="text-xs text-gray-500 font-medium">{card.label}</p>
              <p className="text-base font-bold text-gray-800 mt-1">{card.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Sales */}
      <div className="mb-8">
        <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">
          Sales ({report.sales?.length}) — Total: {formatCurrency(report.totalSales)}
        </h2>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-600">Date</th>
              <th className="border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-600">Buyer</th>
              <th className="border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-600">Items</th>
              <th className="border border-gray-200 px-3 py-2 text-right text-xs font-semibold text-gray-600">Amount</th>
            </tr>
          </thead>
          <tbody>
            {report.sales?.length === 0 ? (
              <tr><td colSpan={4} className="border border-gray-200 px-3 py-3 text-center text-gray-400 text-xs">No sales in this period</td></tr>
            ) : report.sales?.map(s => (
              <tr key={s.id}>
                <td className="border border-gray-200 px-3 py-2 text-gray-600">{formatDate(s.saleDate)}</td>
                <td className="border border-gray-200 px-3 py-2 font-medium">{s.buyerName}</td>
                <td className="border border-gray-200 px-3 py-2 text-gray-500">{s.items?.length} item(s)</td>
                <td className="border border-gray-200 px-3 py-2 text-right font-semibold text-green-700">{formatCurrency(s.totalAmount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Purchases */}
      <div className="mb-8">
        <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">
          Purchases ({report.purchases?.length}) — Total: {formatCurrency(report.totalPurchases)}
        </h2>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-600">Date</th>
              <th className="border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-600">Seller</th>
              <th className="border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-600">Items</th>
              <th className="border border-gray-200 px-3 py-2 text-right text-xs font-semibold text-gray-600">Amount</th>
            </tr>
          </thead>
          <tbody>
            {report.purchases?.length === 0 ? (
              <tr><td colSpan={4} className="border border-gray-200 px-3 py-3 text-center text-gray-400 text-xs">No purchases in this period</td></tr>
            ) : report.purchases?.map(p => (
              <tr key={p.id}>
                <td className="border border-gray-200 px-3 py-2 text-gray-600">{formatDate(p.purchaseDate)}</td>
                <td className="border border-gray-200 px-3 py-2 font-medium">{p.sellerName}</td>
                <td className="border border-gray-200 px-3 py-2 text-gray-500">{p.items?.length} item(s)</td>
                <td className="border border-gray-200 px-3 py-2 text-right font-semibold text-blue-700">{formatCurrency(p.totalAmount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Expenses */}
      <div className="mb-8">
        <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-3">
          Expenses ({report.expenses?.length}) — Total: {formatCurrency(report.totalExpenses)}
        </h2>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-600">Date</th>
              <th className="border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-600">Category</th>
              <th className="border border-gray-200 px-3 py-2 text-left text-xs font-semibold text-gray-600">Description</th>
              <th className="border border-gray-200 px-3 py-2 text-right text-xs font-semibold text-gray-600">Amount</th>
            </tr>
          </thead>
          <tbody>
            {report.expenses?.length === 0 ? (
              <tr><td colSpan={4} className="border border-gray-200 px-3 py-3 text-center text-gray-400 text-xs">No expenses in this period</td></tr>
            ) : report.expenses?.map(e => (
              <tr key={e.id}>
                <td className="border border-gray-200 px-3 py-2 text-gray-600">{formatDate(e.expenseDate)}</td>
                <td className="border border-gray-200 px-3 py-2">{e.category}</td>
                <td className="border border-gray-200 px-3 py-2 text-gray-600">{e.description}</td>
                <td className="border border-gray-200 px-3 py-2 text-right font-semibold text-red-600">{formatCurrency(e.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 pt-4 mt-8 text-center">
        <p className="text-xs text-gray-400">Scrappify — Scrap Business Management System · Confidential</p>
      </div>
    </div>
  )
}
