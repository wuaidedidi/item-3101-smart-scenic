import { useState, useEffect } from 'react'
import { Plus, Search, Edit2, Trash2 } from 'lucide-react'
import api from '../../utils/request'
import Modal, { ConfirmModal } from '../../components/Modal'
import Pagination from '../../components/Pagination'
import toast from 'react-hot-toast'

const categories = ['通知', '公告', '活动']

export default function AnnouncementManage() {
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [form, setForm] = useState({ title: '', content: '', category: '通知', is_top: false, status: 1 })

  const load = () => {
    setLoading(true)
    api.get('/announcements/list', { params: { page, page_size: 10, keyword } })
      .then(res => { setList(res.data.list || []); setTotal(res.data.total || 0) })
      .catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, keyword])

  const openCreate = () => {
    setEditId(null)
    setForm({ title: '', content: '', category: '通知', is_top: false, status: 1 })
    setShowForm(true)
  }

  const openEdit = (item) => {
    setEditId(item.id)
    setForm({ title: item.title, content: item.content, category: item.category, is_top: item.is_top, status: item.status })
    setShowForm(true)
  }

  const handleSubmit = async () => {
    if (!form.title.trim()) { toast.error('请输入标题'); return }
    if (!form.content.trim()) { toast.error('请输入内容'); return }
    try {
      if (editId) {
        await api.put(`/announcements/${editId}`, form)
        toast.success('更新成功')
      } else {
        await api.post('/announcements', form)
        toast.success('创建成功')
      }
      setShowForm(false); load()
    } catch {}
  }

  const handleDelete = async () => {
    try { await api.delete(`/announcements/${deleteId}`); toast.success('删除成功'); load() } catch {}
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="page-title">公告管理</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" /> 发布公告</button>
      </div>

      <div className="card p-4">
        <div className="relative max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input className="input-field pl-9 text-sm" placeholder="搜索公告标题..." value={keyword} onChange={e => { setKeyword(e.target.value); setPage(1) }} />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left py-3 px-4 font-medium text-gray-500">标题</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">分类</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">置顶</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">状态</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">发布时间</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">操作</th>
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">加载中...</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400">暂无数据</td></tr>
              ) : list.map(item => (
                <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-3 px-4 font-medium text-gray-900 max-w-[300px] truncate">{item.title}</td>
                  <td className="py-3 px-4"><span className="badge-info">{item.category}</span></td>
                  <td className="py-3 px-4">{item.is_top ? <span className="text-red-500 text-xs font-medium">置顶</span> : <span className="text-gray-400 text-xs">否</span>}</td>
                  <td className="py-3 px-4"><span className={item.status === 1 ? 'badge-success' : 'badge-danger'}>{item.status === 1 ? '发布' : '草稿'}</span></td>
                  <td className="py-3 px-4 text-gray-500 text-xs">{item.created_at}</td>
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

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editId ? '编辑公告' : '发布公告'} width="max-w-xl">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">标题 <span className="text-red-500">*</span></label>
            <input className="input-field" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="请输入公告标题" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">分类</label>
              <select className="select-field" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
              <select className="select-field" value={form.status} onChange={e => setForm({...form, status: parseInt(e.target.value)})}>
                <option value={1}>发布</option><option value={0}>草稿</option>
              </select>
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.is_top} onChange={e => setForm({...form, is_top: e.target.checked})} className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500" />
                <span className="text-sm text-gray-700">置顶</span>
              </label>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">内容 <span className="text-red-500">*</span></label>
            <textarea className="input-field h-40 resize-none" value={form.content} onChange={e => setForm({...form, content: e.target.value})} placeholder="请输入公告内容" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowForm(false)} className="btn-secondary">取消</button>
            <button onClick={handleSubmit} className="btn-primary">{editId ? '保存修改' : '发布公告'}</button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="删除公告" message="确定要删除该公告吗？" confirmText="确认删除" danger />
    </div>
  )
}
