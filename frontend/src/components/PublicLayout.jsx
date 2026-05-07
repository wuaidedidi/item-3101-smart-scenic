import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import useUserStore from '../stores/userStore'
import { User, LogOut, ShoppingCart, Menu, X, ChevronDown, Settings } from 'lucide-react'

export default function PublicLayout() {
  const { user, logout } = useUserStore()
  const navigate = useNavigate()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)

  const handleLogout = () => {
    logout()
    setShowUserMenu(false)
    navigate('/login')
  }

  const navLinks = [
    { path: '/', label: '首页' },
    { path: '/scenics', label: '景点浏览' },
    { path: '/announcements', label: '景区公告' },
    { path: '/facilities', label: '服务设施' },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <NavLink to="/" className="flex items-center gap-2">
              <img src="/images/logo.png" alt="智慧景区" className="w-9 h-9 rounded-xl shadow-sm" />
              <span className="font-bold text-lg text-gray-900 hidden sm:block">智慧景区</span>
            </NavLink>

            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(link => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={link.path === '/'}
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              {user ? (
                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-primary-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-700 hidden sm:block">
                      {user.nickname || user.username}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-400 hidden sm:block" />
                  </button>
                  {showUserMenu && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
                      <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-20">
                        <div className="px-4 py-2 border-b border-gray-100">
                          <p className="text-sm font-medium text-gray-900">{user.nickname}</p>
                          <p className="text-xs text-gray-500">{user.role === 'admin' ? '管理员' : user.role === 'staff' ? '工作人员' : '游客'}</p>
                        </div>
                        {(user.role === 'admin' || user.role === 'staff') && (
                          <NavLink
                            to="/admin"
                            onClick={() => setShowUserMenu(false)}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          >
                            <Settings className="w-4 h-4" /> 管理后台
                          </NavLink>
                        )}
                        <NavLink
                          to="/my-orders"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <ShoppingCart className="w-4 h-4" /> 我的订单
                        </NavLink>
                        <NavLink
                          to="/profile"
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                          <User className="w-4 h-4" /> 个人中心
                        </NavLink>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                          <LogOut className="w-4 h-4" /> 退出登录
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <NavLink to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 px-3 py-2">登录</NavLink>
                  <NavLink to="/register" className="btn-primary text-sm">注册</NavLink>
                </div>
              )}
              <button
                onClick={() => setMobileMenu(!mobileMenu)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {mobileMenu && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-1">
            {navLinks.map(link => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/'}
                onClick={() => setMobileMenu(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <img src="/images/logo.png" alt="智慧景区" className="w-8 h-8 rounded-lg" />
                <span className="font-bold text-gray-900">智慧景区</span>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">
                打造智慧旅游新体验，让每一次出行都充满美好回忆。
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">快速链接</h4>
              <div className="space-y-2">
                {navLinks.map(link => (
                  <NavLink key={link.path} to={link.path} className="block text-sm text-gray-500 hover:text-primary-600 transition-colors">
                    {link.label}
                  </NavLink>
                ))}
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">联系我们</h4>
              <div className="space-y-2 text-sm text-gray-500">
                <p>客服电话：400-888-9999</p>
                <p>服务时间：08:00 - 20:00</p>
                <p>景区地址：中国·风景名胜区</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-100 mt-6 pt-6 text-center text-sm text-gray-400">
            &copy; 2024 智慧景区管理系统 版权所有
          </div>
        </div>
      </footer>
    </div>
  )
}
