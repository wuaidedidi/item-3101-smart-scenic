import { useState, useEffect } from 'react'
import { ShoppingCart, X } from 'lucide-react'
import api from '../utils/request'
import { ConfirmModal } from '../components/Modal'
import Pagination from '../components/Pagination'
import toast from 'react-hot-toast'

const statusMap = {
  pending: { label: '待支付', cls: 'badge-warning' },
  paid: { label: '已支付', cls: 'badge-info' },
  used: { label: '已使用', cls: 'badge-success' },
  cancelled: { label: '已取消', cls: 'badge-danger' },
  refunded: { label: '已退款', cls: 'badge-danger' },
}

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [cancelId, setCancelId] = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/orders/my', { params: { page, page_size: 10, status } })
      .then(res => { setOrders(res.data.list || []); setTotal(res.data.total || 0) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, status])

  const handleCancel = async () => {
    try {
      await api.post(`/orders/${cancelId}/cancel`)
      toast.success('订单已取消')
      load()
    } catch {}
  }

  const handlePay = async (orderId) => {
    try {
      await api.post(`/orders/${orderId}/pay`)
      toast.success('支付成功')
      load()
    } catch {}
  }

  const tabs = [
    { value: '', label: '全部' },
    { value: 'pending', label: '待支付' },
    { value: 'paid', label: '已支付' },
    { value: 'used', label: '已使用' },
    { value: 'cancelled', label: '已取消' },
    { value: 'refunded', label: '已退款' },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="page-title mb-6">我的订单</h1>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {tabs.map(t => (
          <button
            key={t.value}
            onClick={() => { setStatus(t.value); setPage(1) }}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${status === t.value ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="card p-6 animate-pulse"><div className="h-5 bg-gray-200 rounded w-1/3 mb-3" /><div className="h-4 bg-gray-100 rounded w-2/3" /></div>)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">暂无订单记录</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {orders.map(o => (
              <div key={o.id} className="card p-6">
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-900">{o.scenic_name}</h3>
                      <span className={statusMap[o.status]?.cls}>{statusMap[o.status]?.label}</span>
                    </div>
                    <p className="text-sm text-gray-500">票种：{o.ticket_name} × {o.quantity}</p>
                    <p className="text-sm text-gray-500">游览日期：{o.visit_date}</p>
                    <p className="text-sm text-gray-500">联系人：{o.contact_name} {o.contact_phone}</p>
                    <p className="text-xs text-gray-400">订单号：{o.order_no} | 下单时间：{o.created_at}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-primary-600">¥{o.total_price}</p>
                    {o.status === 'pending' && (
                      <button onClick={() => handlePay(o.id)} className="mt-2 text-sm text-white bg-primary-600 hover:bg-primary-700 px-3 py-1 rounded-lg flex items-center gap-1 ml-auto">
                        去支付
                      </button>
                    )}
                    {(o.status === 'pending' || o.status === 'paid') && (
                      <button onClick={() => setCancelId(o.id)} className="mt-2 text-sm text-red-500 hover:text-red-600 flex items-center gap-1 ml-auto">
                        <X className="w-3.5 h-3.5" /> 取消订单
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} total={total} pageSize={10} onChange={setPage} />
        </>
      )}

      <ConfirmModal
        open={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={handleCancel}
        title="取消订单"
        message="确定要取消该订单吗？取消后将自动退还库存。"
        confirmText="确认取消"
        danger
      />
    </div>
  )
}
