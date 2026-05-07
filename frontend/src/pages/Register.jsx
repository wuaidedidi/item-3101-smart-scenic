import { useState } from 'react'
import { useNavigate, NavLink } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import useUserStore from '../stores/userStore'
import api from '../utils/request'
import toast from 'react-hot-toast'

export default function Register() {
  const navigate = useNavigate()
  const { setLogin } = useUserStore()
  const [form, setForm] = useState({ username: '', password: '', confirmPassword: '', nickname: '', email: '', phone: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (!form.username.trim()) errs.username = '请输入用户名'
    else if (form.username.trim().length < 3) errs.username = '用户名至少3个字符'
    if (!form.password) errs.password = '请输入密码'
    else if (form.password.length < 6) errs.password = '密码至少6位'
    if (form.password !== form.confirmPassword) errs.confirmPassword = '两次密码不一致'
    if (form.email && !/^[\w.-]+@[\w.-]+\.\w+$/.test(form.email)) errs.email = '邮箱格式不正确'
    if (form.phone && !/^1[3-9]\d{9}$/.test(form.phone)) errs.phone = '手机号格式不正确'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const res = await api.post('/auth/register', {
        username: form.username.trim(),
        password: form.password,
        nickname: form.nickname.trim() || form.username.trim(),
        email: form.email.trim(),
        phone: form.phone.trim()
      })
      setLogin(res.data.token, res.data.user)
      toast.success('注册成功')
      navigate('/')
    } catch {
    } finally {
      setLoading(false)
    }
  }

  const Field = ({ label, name, type = 'text', placeholder, required = false }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {name === 'password' || name === 'confirmPassword' ? (
        <div className="relative">
          <input
            type={showPwd ? 'text' : 'password'}
            className={`input-field pr-10 ${errors[name] ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
            placeholder={placeholder}
            value={form[name]}
            onChange={e => { setForm({ ...form, [name]: e.target.value }); setErrors({ ...errors, [name]: '' }) }}
            autoComplete={name === 'password' ? 'new-password' : 'new-password'}
          />
          {name === 'password' && (
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          )}
        </div>
      ) : (
        <input
          type={type}
          className={`input-field ${errors[name] ? 'border-red-300 focus:ring-red-500 focus:border-red-500' : ''}`}
          placeholder={placeholder}
          value={form[name]}
          onChange={e => { setForm({ ...form, [name]: e.target.value }); setErrors({ ...errors, [name]: '' }) }}
        />
      )}
      {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name]}</p>}
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <img src="/images/logo.png" alt="智慧景区" className="w-10 h-10 rounded-xl shadow-sm" />
          <span className="text-xl font-bold text-gray-900">智慧景区</span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">创建账号</h2>
          <p className="text-gray-500 mb-6">注册后即可在线购票</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="用户名" name="username" placeholder="3-20个字符" required />
            <Field label="密码" name="password" placeholder="至少6位" required />
            <Field label="确认密码" name="confirmPassword" placeholder="请再次输入密码" required />
            <Field label="昵称" name="nickname" placeholder="选填" />
            <Field label="邮箱" name="email" type="email" placeholder="选填" />
            <Field label="手机号" name="phone" placeholder="选填" />

            <button type="submit" disabled={loading} className="w-full btn-primary py-3 text-base mt-2">
              {loading ? '注册中...' : '注册'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            已有账号？
            <NavLink to="/login" className="text-primary-600 hover:text-primary-700 font-medium ml-1">立即登录</NavLink>
          </p>
        </div>
      </div>
    </div>
  )
}
