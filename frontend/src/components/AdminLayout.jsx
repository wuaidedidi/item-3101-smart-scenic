import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import useUserStore from '../stores/userStore'
import {
  LayoutDashboard, Mountain, Ticket, ShoppingCart, MessageSquare,
  Megaphone, Building2, Users, User, LogOut, Menu, X, ChevronDown
} from 'lucide-react'

const adminMenus = [
  { path: '/admin', icon: LayoutDashboard, label: '数据概览', roles: ['admin', 'staff'] },
  { path: '/admin/scenics', icon: Mountain, label: '景点管理', roles: ['admin', 'staff'] },
  { path: '/admin/tickets', icon: Ticket, label: '门票管理', roles: ['admin', 'staff'] },
  { path: '/admin/orders', icon: ShoppingCart, label: '订单管理', roles: ['admin', 'staff'] },
  { path: '/admin/reviews', icon: MessageSquare, label: '评价管理', roles: ['admin', 'staff'] },
  { path: '/admin/announcements', icon: Megaphone, label: '公告管理', roles: ['admin', 'staff'] },
  { path: '/admin/facilities', icon: Building2, label: '设施管理', roles: ['admin', 'staff'] },
  { path: '/admin/users', icon: Users, label: '用户管理', roles: ['admin'] },
]

export default function AdminLayout() {
  const { user, logout } = useUserStore()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)

  const filteredMenus = adminMenus.filter(m => m.roles.includes(user?.role))

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className={`${collapsed ? 'w-16' : 'w-60'} bg-white border-r border-gray-200 flex flex-col transition-all duration-300 shrink-0`}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <img src="/images/logo.png" alt="智慧景区" className="w-8 h-8 rounded-lg" />
              <span className="font-bold text-gray-900 text-sm">智慧景区管理</span>
            </div>
          )}
          <button onClick={() => setCollapsed(!collapsed)} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            {collapsed ? <Menu className="w-5 h-5 text-gray-500" /> : <X className="w-4 h-4 text-gray-500" />}
          </button>
        </div>
        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {filteredMenus.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>
        {!collapsed && (
          <div className="p-3 border-t border-gray-100">
            <NavLink
              to="/"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-colors"
            >
              <Mountain className="w-4 h-4" />
              <span>返回前台</span>
            </NavLink>
          </div>
        )}
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
          <div />
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-primary-600" />
              </div>
              <span className="text-sm font-medium text-gray-700">{user?.nickname || user?.username}</span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>
            {showUserMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} />
                <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-20">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="text-sm font-medium text-gray-900">{user?.nickname}</p>
                    <p className="text-xs text-gray-500">{user?.role === 'admin' ? '管理员' : '工作人员'}</p>
                  </div>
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
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
