import { useState, useEffect } from 'react'
import { Search, Eye, EyeOff, Trash2, Star } from 'lucide-react'
import api from '../../utils/request'
import Pagination from '../../components/Pagination'
import { ConfirmModal } from '../../components/Modal'
import toast from 'react-hot-toast'

export default function ReviewManage() {
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState(null)

  const load = () => {
    setLoading(true)
    api.get('/reviews/list', { params: { page, page_size: 10 } })
      .then(res => { setList(res.data.list || []); setTotal(res.data.total || 0) })
      .catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page])

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 1 ? 0 : 1
    try {
      await api.put(`/reviews/${id}/status`, null, { params: { status: newStatus } })
      toast.success(newStatus === 1 ? '评价已显示' : '评价已隐藏')
      load()
    } catch {}
  }

  const handleDelete = async () => {
    try { await api.delete(`/reviews/${deleteId}`); toast.success('删除成功'); load() } catch {}
  }

  return (
    <div className="space-y-6">
      <h1 className="page-title">评价管理</h1>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left py-3 px-4 font-medium text-gray-500">用户</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">景点</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">评分</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">评价内容</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">状态</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">时间</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">操作</th>
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">加载中...</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">暂无数据</td></tr>
              ) : list.map(r => (
                <tr key={r.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-3 px-4 text-gray-700">{r.username}</td>
                  <td className="py-3 px-4 text-gray-700">{r.scenic_name}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-0.5">
                      {[1,2,3,4,5].map(i => <Star key={i} className={`w-3.5 h-3.5 ${i <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />)}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-600 max-w-[300px] truncate">{r.content}</td>
                  <td className="py-3 px-4"><span className={r.status === 1 ? 'badge-success' : 'badge-danger'}>{r.status === 1 ? '显示' : '隐藏'}</span></td>
                  <td className="py-3 px-4 text-gray-500 text-xs">{r.created_at}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => toggleStatus(r.id, r.status)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600" title={r.status === 1 ? '隐藏' : '显示'}>
                        {r.status === 1 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      <button onClick={() => setDeleteId(r.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4"><Pagination page={page} total={total} pageSize={10} onChange={setPage} /></div>
      </div>

      <ConfirmModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="删除评价" message="确定要删除该评价吗？删除后将重新计算景点评分。" confirmText="确认删除" danger />
    </div>
  )
}
