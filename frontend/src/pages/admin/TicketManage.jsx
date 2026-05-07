import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2 } from 'lucide-react'
import api from '../../utils/request'
import Modal, { ConfirmModal } from '../../components/Modal'
import Pagination from '../../components/Pagination'
import toast from 'react-hot-toast'

export default function TicketManage() {
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [scenics, setScenics] = useState([])
  const [form, setForm] = useState({ scenic_id: '', name: '', price: 0, original_price: 0, description: '', stock: 999, daily_limit: 500, status: 1 })

  const load = () => {
    setLoading(true)
    api.get('/tickets/list', { params: { page, page_size: 10, keyword } })
      .then(res => { setList(res.data.list || []); setTotal(res.data.total || 0) })
      .catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, keyword])
  useEffect(() => {
    api.get('/scenics/list', { params: { page: 1, page_size: 100 } })
      .then(res => setScenics(res.data.list || []))
      .catch(() => {})
  }, [])

  const openCreate = () => {
    setEditId(null)
    setForm({ scenic_id: scenics[0]?.id || '', name: '', price: 0, original_price: 0, description: '', stock: 999, daily_limit: 500, status: 1 })
    setShowForm(true)
  }

  const openEdit = (item) => {
    setEditId(item.id)
    setForm({ scenic_id: item.scenic_id, name: item.name, price: item.price, original_price: item.original_price, description: item.description, stock: item.stock, daily_limit: item.daily_limit, status: item.status })
    setShowForm(true)
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error('请输入票种名称'); return }
    if (!form.scenic_id) { toast.error('请选择关联景点'); return }
    if (form.price < 0) { toast.error('价格不能为负数'); return }
    try {
      if (editId) {
        const { scenic_id, ...updateData } = form
        await api.put(`/tickets/${editId}`, updateData)
        toast.success('更新成功')
      } else {
        await api.post('/tickets', { ...form, scenic_id: parseInt(form.scenic_id) })
        toast.success('创建成功')
      }
      setShowForm(false); load()
    } catch {}
  }

  const handleDelete = async () => {
    try { await api.delete(`/tickets/${deleteId}`); toast.success('删除成功'); load() } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="page-title">门票管理</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> 新增票种</button>
      </div>

      <div className="card p-4">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input-field pl-9 text-sm" placeholder="搜索票种..." value={keyword} onChange={e => { setKeyword(e.target.value); setPage(1) }} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left py-3 px-4 font-medium text-gray-500">票种名称</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">所属景点</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">价格</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">原价</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">库存</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">状态</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">操作</th>
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">加载中...</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-gray-400">暂无数据</td></tr>
              ) : list.map(item => (
                <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-3 px-4 font-medium text-gray-900">{item.name}</td>
                  <td className="py-3 px-4 text-gray-600">{item.scenic_name}</td>
                  <td className="py-3 px-4 text-primary-600 font-medium">¥{item.price}</td>
                  <td className="py-3 px-4 text-gray-400 line-through">¥{item.original_price}</td>
                  <td className="py-3 px-4 text-gray-600">{item.stock}</td>
                  <td className="py-3 px-4"><span className={item.status === 1 ? 'badge-success' : 'badge-danger'}>{item.status === 1 ? '在售' : '停售'}</span></td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4"><Pagination page={page} total={total} pageSize={10} onChange={setPage} /></div>
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editId ? '编辑票种' : '新增票种'}>
        <div className="space-y-4">
          {!editId && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">所属景点 <span className="text-red-500">*</span></label>
              <select className="select-field" value={form.scenic_id} onChange={e => setForm({...form, scenic_id: parseInt(e.target.value)})}>
                <option value="">请选择景点</option>
                {scenics.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">票种名称 <span className="text-red-500">*</span></label>
            <input className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="如：成人票、儿童票" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">售价(元)</label>
              <input type="number" min="0" step="0.01" className="input-field" value={form.price} onChange={e => setForm({...form, price: parseFloat(e.target.value) || 0})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">原价(元)</label>
              <input type="number" min="0" step="0.01" className="input-field" value={form.original_price} onChange={e => setForm({...form, original_price: parseFloat(e.target.value) || 0})} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
            <input className="input-field" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="票种说明" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">库存</label>
              <input type="number" min="0" className="input-field" value={form.stock} onChange={e => setForm({...form, stock: parseInt(e.target.value) || 0})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">每日限量</label>
              <input type="number" min="0" className="input-field" value={form.daily_limit} onChange={e => setForm({...form, daily_limit: parseInt(e.target.value) || 0})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
              <select className="select-field" value={form.status} onChange={e => setForm({...form, status: parseInt(e.target.value)})}>
                <option value={1}>在售</option><option value={0}>停售</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowForm(false)} className="btn-secondary">取消</button>
            <button onClick={handleSubmit} className="btn-primary">{editId ? '保存修改' : '创建票种'}</button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="删除票种" message="确定要删除该票种吗？" confirmText="确认删除" danger />
    </div>
  )
}
