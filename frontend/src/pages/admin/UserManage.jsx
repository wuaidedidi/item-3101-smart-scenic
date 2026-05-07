import { useState, useEffect } from 'react'
import { Search, Edit2, Trash2 } from 'lucide-react'
import api from '../../utils/request'
import Modal, { ConfirmModal } from '../../components/Modal'
import Pagination from '../../components/Pagination'
import useUserStore from '../../stores/userStore'
import toast from 'react-hot-toast'

const roleLabels = { admin: '管理员', staff: '工作人员', visitor: '游客' }

export default function UserManage() {
  const { user: currentUser } = useUserStore()
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [keyword, setKeyword] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [form, setForm] = useState({ role: 'visitor', status: 1, nickname: '', email: '', phone: '' })

  const load = () => {
    setLoading(true)
    api.get('/users/list', { params: { page, page_size: 10, keyword, role: roleFilter } })
      .then(res => { setList(res.data.list || []); setTotal(res.data.total || 0) })
      .catch(() => {}).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page, keyword, roleFilter])

  const openEdit = (user) => {
    setEditUser(user)
    setForm({ role: user.role, status: user.status, nickname: user.nickname || '', email: user.email || '', phone: user.phone || '' })
    setShowForm(true)
  }

  const handleSubmit = async () => {
    try {
      await api.put(`/users/${editUser.id}`, form)
      toast.success('更新成功')
      setShowForm(false)
      load()
    } catch {}
  }

  const handleDelete = async () => {
    try { await api.delete(`/users/${deleteId}`); toast.success('删除成功'); load() } catch {}
  }

  const isSelf = (userId) => currentUser?.id === userId

  return (
    <div className="space-y-6">
      <h1 className="page-title">用户管理</h1>

      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input className="input-field pl-9 text-sm" placeholder="搜索用户名/昵称/手机号..." value={keyword} onChange={e => { setKeyword(e.target.value); setPage(1) }} />
          </div>
          <select className="select-field max-w-[140px] text-sm" value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(1) }}>
            <option value="">全部角色</option>
            <option value="admin">管理员</option>
            <option value="staff">工作人员</option>
            <option value="visitor">游客</option>
          </select>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left py-3 px-4 font-medium text-gray-500">用户名</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">昵称</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">邮箱</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">手机号</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">角色</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">状态</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">注册时间</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">操作</th>
            </tr></thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-12 text-gray-400">加载中...</td></tr>
              ) : list.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-gray-400">暂无数据</td></tr>
              ) : list.map(u => (
                <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                  <td className="py-3 px-4 font-medium text-gray-900">{u.username} {isSelf(u.id) && <span className="text-xs text-primary-600">(我)</span>}</td>
                  <td className="py-3 px-4 text-gray-600">{u.nickname}</td>
                  <td className="py-3 px-4 text-gray-500 text-xs">{u.email || '-'}</td>
                  <td className="py-3 px-4 text-gray-500 text-xs">{u.phone || '-'}</td>
                  <td className="py-3 px-4"><span className={`badge-${u.role === 'admin' ? 'danger' : u.role === 'staff' ? 'warning' : 'info'}`}>{roleLabels[u.role]}</span></td>
                  <td className="py-3 px-4"><span className={u.status === 1 ? 'badge-success' : 'badge-danger'}>{u.status === 1 ? '正常' : '禁用'}</span></td>
                  <td className="py-3 px-4 text-gray-500 text-xs">{u.created_at}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(u)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600"><Edit2 className="w-4 h-4" /></button>
                      {!isSelf(u.id) && u.role !== 'admin' && (
                        <button onClick={() => setDeleteId(u.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 className="w-4 h-4" /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4"><Pagination page={page} total={total} pageSize={10} onChange={setPage} /></div>
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title={`编辑用户 - ${editUser?.username}`}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">昵称</label>
            <input className="input-field" value={form.nickname} onChange={e => setForm({...form, nickname: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
              <input className="input-field" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">手机号</label>
              <input className="input-field" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">角色</label>
              <select
                className="select-field"
                value={form.role}
                onChange={e => setForm({...form, role: e.target.value})}
                disabled={isSelf(editUser?.id)}
              >
                <option value="admin">管理员</option>
                <option value="staff">工作人员</option>
                <option value="visitor">游客</option>
              </select>
              {isSelf(editUser?.id) && <p className="text-xs text-gray-400 mt-1">不能修改自己的角色</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">状态</label>
              <select
                className="select-field"
                value={form.status}
                onChange={e => setForm({...form, status: parseInt(e.target.value)})}
                disabled={isSelf(editUser?.id)}
              >
                <option value={1}>正常</option>
                <option value={0}>禁用</option>
              </select>
              {isSelf(editUser?.id) && <p className="text-xs text-gray-400 mt-1">不能禁用自己的账号</p>}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowForm(false)} className="btn-secondary">取消</button>
            <button onClick={handleSubmit} className="btn-primary">保存修改</button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} title="删除用户" message="确定要删除该用户吗？如果该用户有关联的订单或评价，将无法删除。" confirmText="确认删除" danger />
    </div>
  )
}
