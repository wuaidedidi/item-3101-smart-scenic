import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2 } from 'lucide-react'
import api from '../../utils/request'
import Modal, { ConfirmModal } from '../../components/Modal'
import Pagination from '../../components/Pagination'
import toast from 'react-hot-toast'

const typeLabels = { parking: '停车场', restaurant: '餐饮', restroom: '卫生间', shop: '商店', medical: '医疗', service: '服务中心', other: '其他' }
const typeOptions = Object.entries(typeLabels)

export default function FacilityManage() {
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [keyword, setKeyword] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [scenics, setScenics] = useState([])
  const [form, setForm] = useState({ name: '', type: 'other', location: '', description: '', status: 1, scenic_id: '' })

  const load = () => {
    setLoading(true)
    api.get('/facilities/list', { params: { page, page_size: 10, keyword, type: typeFilter } })
      .then(res => { setList(res.data.list || []); setTotal(res.data.total || 0) })
      .catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, keyword, typeFilter])
  useEffect(() => {
    api.get('/scenics/list', { params: { page: 1, page_size: 100 } })
      .then(res => setScenics(res.data.list || []))
      .catch(() => {})
  }, [])

  const openCreate = () => {
    setEditId(null)
    setForm({ name: '', type: 'other', location: '', description: '', status: 1, scenic_id: '' })
    setShowForm(true)
  }

  const openEdit = (item) => {
    setEditId(item.id)
    setForm({ name: item.name, type: item.type, location: item.location, description: item.description, status: item.status, scenic_id: item.scenic_id || '' })
    setShowForm(true)
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error('请输入设施名称'); return }
    const data = { ...form, scenic_id: form.scenic_id ? parseInt(form.scenic_id) : null }
    try {
      if (editId) {
        await api.put(`/facilities/${editId}`, data)
        toast.success('更新成功')
      } else {
        await api.post('/facilities', data)
        toast.success('创建成功')
      }
      setShowForm(false); load()
    } catch {}
  }

  const handleDelete = async () => {
    try { await api.delete(`/facilities/${deleteId}`); toast.success('删除成功'); load() } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="page-title">设施管理</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> 新增设施</button>
      </div>

      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input className="input-field pl-9 text-sm" placeholder="搜索设施..." value={keyword} onChange={e => { setKeyword(e.target.value); setPage(1) }} />
          </div>
          <select className="select-field max-w-[160px] text-sm" value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1) }}>
            <option value="">全部类型</option>
            {typeOptions.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left py-3 px-4 font-medium text-gray-500">设施名称</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">类型</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">所属景点</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">位置</th>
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
                  <td className="py-3 px-4"><span className="badge-info">{typeLabels[item.type] || item.type}</span></td>
                  <td className="py-3 px-4 text-gray-600">{item.scenic_name || '-'}</td>
                  <td className="py-3 px-4 text-gray-600 max-w-[200px] truncate">{item.location}</td>
                  <td className="py-3 px-4"><span className={item.status === 1 ? 'badge-success' : 'badge-danger'}>{item.status === 1 ? '正常' : '停用'}</span></td>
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

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editId ? '编辑设施' : '新增设施'}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">设施名称 <span className="text-red-500">*</span></label>
            <input className="input-field" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="请输入设施名称" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">类型</label>
              <select className="select-field" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                {typeOptions.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">所属景点</label>
              <select className="select-field" value={form.scenic_id} onChange={e => setForm({...form, scenic_id: e.target.value})}>
                <option value="">不关联景点</option>
                {scenics.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">位置</label>
            <input className="input-field" value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="设施位置" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">描述</label>
            <textarea className="input-field h-20 resize-none" value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="设施描述" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
            <select className="select-field" value={form.status} onChange={e => setForm({...form, status: parseInt(e.target.value)})}>
              <option value={1}>正常</option><option value={0}>停用</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowForm(false)} className="btn-secondary">取消</button>
            <button onClick={handleSubmit} className="btn-primary">{editId ? '保存修改' : '创建设施'}</button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="删除设施" message="确定要删除该设施吗？" confirmText="确认删除" danger />
    </div>
  )
}
