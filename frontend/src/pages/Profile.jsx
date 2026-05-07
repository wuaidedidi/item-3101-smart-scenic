import { useState } from 'react'
import { User, Mail, Phone, Lock, Save } from 'lucide-react'
import useUserStore from '../stores/userStore'
import api from '../utils/request'
import toast from 'react-hot-toast'

export default function Profile() {
  const { user, updateUser } = useUserStore()
  const [form, setForm] = useState({ nickname: user?.nickname || '', email: user?.email || '', phone: user?.phone || '' })
  const [pwdForm, setPwdForm] = useState({ old_password: '', new_password: '', confirm_password: '' })
  const [saving, setSaving] = useState(false)
  const [changingPwd, setChangingPwd] = useState(false)
  const [errors, setErrors] = useState({})
  const [pwdErrors, setPwdErrors] = useState({})

  const validateProfile = () => {
    const errs = {}
    if (form.email && !/^[\w.-]+@[\w.-]+\.\w+$/.test(form.email)) errs.email = '邮箱格式不正确'
    if (form.phone && !/^1[3-9]\d{9}$/.test(form.phone)) errs.phone = '手机号格式不正确'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSaveProfile = async () => {
    if (!validateProfile()) return
    setSaving(true)
    try {
      const res = await api.put('/users/profile', form)
      updateUser(res.data)
      toast.success('个人信息更新成功')
    } catch {} finally { setSaving(false) }
  }

  const handleChangePwd = async () => {
    const errs = {}
    if (!pwdForm.old_password) errs.old_password = '请输入原密码'
    if (!pwdForm.new_password) errs.new_password = '请输入新密码'
    else if (pwdForm.new_password.length < 6) errs.new_password = '新密码至少6位'
    if (pwdForm.new_password !== pwdForm.confirm_password) errs.confirm_password = '两次密码不一致'
    setPwdErrors(errs)
    if (Object.keys(errs).length > 0) return
    setChangingPwd(true)
    try {
      await api.put('/users/password', { old_password: pwdForm.old_password, new_password: pwdForm.new_password })
      toast.success('密码修改成功')
      setPwdForm({ old_password: '', new_password: '', confirm_password: '' })
    } catch {} finally { setChangingPwd(false) }
  }

  const roleLabels = { admin: '管理员', staff: '工作人员', visitor: '游客' }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="page-title mb-6">个人中心</h1>

      <div className="card p-6 mb-6">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
          <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center">
            <User className="w-8 h-8 text-primary-600" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{user?.nickname || user?.username}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="badge-info">{roleLabels[user?.role] || '游客'}</span>
              <span className="text-sm text-gray-500">@{user?.username}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">昵称</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input className="input-field pl-10" value={form.nickname} onChange={e => setForm({...form, nickname: e.target.value})} placeholder="请输入昵称" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input className={`input-field pl-10 ${errors.email ? 'border-red-300' : ''}`} value={form.email} onChange={e => { setForm({...form, email: e.target.value}); setErrors({...errors, email: ''}) }} placeholder="选填" />
            </div>
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">手机号</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input className={`input-field pl-10 ${errors.phone ? 'border-red-300' : ''}`} value={form.phone} onChange={e => { setForm({...form, phone: e.target.value}); setErrors({...errors, phone: ''}) }} placeholder="选填" />
            </div>
            {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
          </div>
          <button onClick={handleSaveProfile} disabled={saving} className="btn-primary flex items-center gap-2">
            <Save className="w-4 h-4" /> {saving ? '保存中...' : '保存修改'}
          </button>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Lock className="w-5 h-5 text-gray-600" /> 修改密码
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">原密码</label>
            <input type="password" className={`input-field ${pwdErrors.old_password ? 'border-red-300' : ''}`} value={pwdForm.old_password} onChange={e => { setPwdForm({...pwdForm, old_password: e.target.value}); setPwdErrors({...pwdErrors, old_password: ''}) }} placeholder="请输入原密码" autoComplete="current-password" />
            {pwdErrors.old_password && <p className="text-red-500 text-xs mt-1">{pwdErrors.old_password}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">新密码</label>
            <input type="password" className={`input-field ${pwdErrors.new_password ? 'border-red-300' : ''}`} value={pwdForm.new_password} onChange={e => { setPwdForm({...pwdForm, new_password: e.target.value}); setPwdErrors({...pwdErrors, new_password: ''}) }} placeholder="至少6位" autoComplete="new-password" />
            {pwdErrors.new_password && <p className="text-red-500 text-xs mt-1">{pwdErrors.new_password}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">确认新密码</label>
            <input type="password" className={`input-field ${pwdErrors.confirm_password ? 'border-red-300' : ''}`} value={pwdForm.confirm_password} onChange={e => { setPwdForm({...pwdForm, confirm_password: e.target.value}); setPwdErrors({...pwdErrors, confirm_password: ''}) }} placeholder="再次输入新密码" autoComplete="new-password" />
            {pwdErrors.confirm_password && <p className="text-red-500 text-xs mt-1">{pwdErrors.confirm_password}</p>}
          </div>
          <button onClick={handleChangePwd} disabled={changingPwd} className="btn-primary">
            {changingPwd ? '修改中...' : '修改密码'}
          </button>
        </div>
      </div>
    </div>
  )
}
