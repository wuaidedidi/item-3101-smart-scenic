import { useState } from 'react'
import { useNavigate, NavLink } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import useUserStore from '../stores/userStore'
import api from '../utils/request'
import toast from 'react-hot-toast'

export default function Login() {
  const navigate = useNavigate()
  const { setLogin } = useUserStore()
  const [form, setForm] = useState({ username: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.username.trim()) { toast.error('请输入用户名'); return }
    if (!form.password.trim()) { toast.error('请输入密码'); return }
    setLoading(true)
    try {
      const res = await api.post('/auth/login', form)
      setLogin(res.data.token, res.data.user)
      toast.success('登录成功')
      if (res.data.user.role === 'admin' || res.data.user.role === 'staff') {
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src="/images/login-bg.png" alt="景区风景" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary-900/70 via-primary-800/60 to-emerald-900/50" />
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-3 mb-8">
            <img src="/images/logo.png" alt="智慧景区" className="w-12 h-12 rounded-2xl shadow-sm" />
            <span className="text-2xl font-bold">智慧景区</span>
          </div>
          <h1 className="text-4xl font-bold leading-tight mb-4">
            探索自然之美<br />开启智慧旅程
          </h1>
          <p className="text-lg text-white/70 leading-relaxed max-w-md">
            一站式景区管理平台，为您提供便捷的在线购票、实时导览、智能推荐等全方位服务体验。
          </p>
          <div className="mt-12 grid grid-cols-3 gap-6">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <div className="text-3xl font-bold">6+</div>
              <div className="text-sm text-white/60 mt-1">精品景点</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <div className="text-3xl font-bold">10+</div>
              <div className="text-sm text-white/60 mt-1">服务设施</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
              <div className="text-3xl font-bold">4.8</div>
              <div className="text-sm text-white/60 mt-1">平均评分</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <img src="/images/logo.png" alt="智慧景区" className="w-10 h-10 rounded-xl shadow-sm" />
            <span className="text-xl font-bold text-gray-900">智慧景区</span>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-1">欢迎回来</h2>
            <p className="text-gray-500 mb-8">请登录您的账号</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">用户名</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="请输入用户名"
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  autoComplete="username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">密码</label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    className="input-field pr-10"
                    placeholder="请输入密码"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 text-base"
              >
                {loading ? '登录中...' : '登录'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-500">
              还没有账号？
              <NavLink to="/register" className="text-primary-600 hover:text-primary-700 font-medium ml-1">
                立即注册
              </NavLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
