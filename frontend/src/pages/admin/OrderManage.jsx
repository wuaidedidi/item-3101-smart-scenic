import { useState, useEffect } from 'react'
import { Search } from 'lucide-react'
import api from '../../utils/request'
import Pagination from '../../components/Pagination'
import { ConfirmModal } from '../../components/Modal'
import toast from 'react-hot-toast'

const statusMap = {
  pending: { label: '待支付', cls: 'badge-warning' },
  paid: { label: '已支付', cls: 'badge-info' },
  used: { label: '已使用', cls: 'badge-success' },
  cancelled: { label: '已取消', cls: 'badge-danger' },
  refunded: { label: '已退款', cls: 'badge-danger' },
}

export default function OrderManage() {
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [confirmAction, setConfirmAction] = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/orders/list', { params: { page, page_size: 10, keyword, status: statusFilter } })
      .then(res => { setList(res.data.list || []); setTotal(res.data.total || 0) })
      .catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, keyword, statusFilter])

  const handleStatusChange = async () => {
    if (!confirmAction) return
    try {
      await api.put(`/orders/${confirmAction.id}/status`, null, { params: { new_status: confirmAction.status } })
      toast.success('状态更新成功')
      load()
    } catch {}
  }

  const getActions = (order) => {
    const actions = []
    if (order.status === 'pending') {
      actions.push({ label: '确认支付', status: 'paid', color: 'text-blue-600 hover:bg-blue-50' })
      actions.push({ label: '取消', status: 'cancelled', color: 'text-red-600 hover:bg-red-50' })
    }
    if (order.status === 'paid') {
      actions.push({ label: '标记已使用', status: 'used', color: 'text-green-600 hover:bg-green-50' })
      actions.push({ label: '退款', status: 'refunded', color: 'text-red-600 hover:bg-red-50' })
    }
    return actions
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
    <div className="space-y-6">
      <h1 className="page-title">订单管理</h1>

      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input className="input-field pl-9 text-sm" placeholder="搜索订单号/景点/联系人..." value={keyword} onChange={e => { setKeyword(e.target.value); setPage(1) }} />
          </div>
          <div className="flex gap-2 flex-wrap">
            {tabs.map(t => (
              <button key={t.value} onClick={() => { setStatusFilter(t.value); setPage(1) }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === t.value ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left py-3 px-4 font-medium text-gray-500">订单号</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">用户</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">景点/票种</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">数量</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">金额</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">游览日期</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">状态</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">下单时间</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">操作</th>
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="text-center py-12 text-gray-400">加载中...</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={9} className="text-center py-12 text-gray-400">暂无数据</td></tr>
              ) : list.map(o => (
                <tr key={o.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-3 px-4 text-xs text-gray-500 font-mono">{o.order_no}</td>
                  <td className="py-3 px-4 text-gray-700">{o.username}</td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-gray-900 text-xs">{o.scenic_name}</p>
                    <p className="text-xs text-gray-500">{o.ticket_name}</p>
                  </td>
                  <td className="py-3 px-4 text-gray-600">{o.quantity}</td>
                  <td className="py-3 px-4 text-primary-600 font-medium">¥{o.total_price}</td>
                  <td className="py-3 px-4 text-gray-600 text-xs">{o.visit_date}</td>
                  <td className="py-3 px-4"><span className={statusMap[o.status]?.cls}>{statusMap[o.status]?.label}</span></td>
                  <td className="py-3 px-4 text-gray-500 text-xs">{o.created_at}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1">
                      {getActions(o).map(a => (
                        <button key={a.status} onClick={() => setConfirmAction({ id: o.id, status: a.status, label: a.label })}
                          className={`px-2 py-1 rounded text-xs font-medium transition-colors ${a.color}`}>
                          {a.label}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4"><Pagination page={page} total={total} pageSize={10} onChange={setPage} /></div>
      </div>

      <ConfirmModal
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleStatusChange}
        title="确认操作"
        message={`确定要将订单状态变更为"${confirmAction?.label}"吗？`}
        confirmText="确认"
        danger={confirmAction?.status === 'refunded'}
      />
    </div>
  )
}
