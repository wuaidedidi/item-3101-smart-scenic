import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2 } from 'lucide-react'
import api from '../../utils/request'
import Modal from '../../components/Modal'
import { ConfirmModal } from '../../components/Modal'
import Pagination from '../../components/Pagination'
import toast from 'react-hot-toast'

const categories = ['自然风光', '人文景观', '休闲娱乐', '历史古迹']

export default function ScenicManage() {
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [form, setForm] = useState({ name: '', category: '自然风光', description: '', location: '', opening_hours: '08:00-18:00', status: 1, sort_order: 0 })

  const load = () => {
    setLoading(true)
    api.get('/scenics/list', { params: { page, page_size: 10, keyword } })
      .then(res => { setList(res.data.list || []); setTotal(res.data.total || 0) })
      .catch(() => {}).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [page, keyword])

  const openCreate = () => {
    setEditId(null)
    setForm({ name: '', category: '自然风光', description: '', location: '', opening_hours: '08:00-18:00', status: 1, sort_order: 0 })
    setShowForm(true)
  }

  const openEdit = (item) => {
    setEditId(item.id)
    setForm({ name: item.name, category: item.category, description: item.description, location: item.location, opening_hours: item.opening_hours, status: item.status, sort_order: item.sort_order })
    setShowForm(true)
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error('请输入景点名称'); return }
    try {
      if (editId) {
        await api.put(`/scenics/${editId}`, form)
        toast.success('更新成功')
      } else {
        await api.post('/scenics', form)
        toast.success('创建成功')
      }
      setShowForm(false)
      load()
    } catch {}
  }

  const handleDelete = async () => {
    try { await api.delete(`/scenics/${deleteId}`); toast.success('删除成功'); load() } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="page-title">景点管理</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> 新增景点</button>
      </div>

      <div className="card p-4">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input-field pl-9 text-sm" placeholder="搜索景点..." value={keyword} onChange={e => { setKeyword(e.target.value); setPage(1) }} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left py-3 px-4 font-medium text-gray-500">景点名称</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">分类</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">位置</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">评分</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">状态</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">操作</th>
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">加载中...</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">暂无数据</td></tr>
              ) : list.map(item => (
                <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-3 px-4 font-medium text-gray-900">{item.name}</td>
                  <td className="py-3 px-4 text-gray-600">{item.category}</td>
                  <td className="py-3 px-4 text-gray-600 max-w-[200px] truncate">{item.location}</td>
                  <td className="py-3 px-4 text-yellow-600 font-medium">{item.rating}</td>
                  <td className="py-3 px-4"><span className={item.status === 1 ? 'badge-success' : 'badge-danger'}>{item.status === 1 ? '上线' : '下线'}</span></td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(item)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => setDeleteId(item.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4"><Pagination page={page} total={total} pageSize={10} onChange={setPage} /></div>
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editId ? '编辑景点' : '新增景点'} width="max-w-xl">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">景点名称 <span className="text-red-500">*</span></label>
            <input className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="请输入景点名称" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
              <select className="select-field" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">开放时间</label>
              <input className="input-field" value={form.opening_hours} onChange={e => setForm({...form, opening_hours: e.target.value})} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">位置</label>
            <input className="input-field" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="景点位置" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
            <textarea className="input-field h-24 resize-none" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="景点描述" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
              <select className="select-field" value={form.status} onChange={e => setForm({...form, status: parseInt(e.target.value)})}>
                <option value={1}>上线</option><option value={0}>下线</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">排序权重</label>
              <input type="number" className="input-field" value={form.sort_order} onChange={e => setForm({...form, sort_order: parseInt(e.target.value) || 0})} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowForm(false)} className="btn-secondary">取消</button>
            <button onClick={handleSubmit} className="btn-primary">{editId ? '保存修改' : '创建景点'}</button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="删除景点" message="确定要删除该景点吗？此操作不可恢复。" confirmText="确认删除" danger />
    </div>
  )
}
