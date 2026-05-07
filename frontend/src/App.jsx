import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import ErrorBoundary from './components/ErrorBoundary'
import PublicLayout from './components/PublicLayout'
import AdminLayout from './components/AdminLayout'
import useUserStore from './stores/userStore'

import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ScenicList from './pages/ScenicList'
import ScenicDetail from './pages/ScenicDetail'
import MyOrders from './pages/MyOrders'
import Profile from './pages/Profile'
import Announcements from './pages/Announcements'
import AnnouncementDetail from './pages/AnnouncementDetail'
import FacilitiesPage from './pages/FacilitiesPage'

import Dashboard from './pages/admin/Dashboard'
import ScenicManage from './pages/admin/ScenicManage'
import TicketManage from './pages/admin/TicketManage'
import OrderManage from './pages/admin/OrderManage'
import ReviewManage from './pages/admin/ReviewManage'
import AnnouncementManage from './pages/admin/AnnouncementManage'
import FacilityManage from './pages/admin/FacilityManage'
import UserManage from './pages/admin/UserManage'

function RequireAuth({ children }) {
  const { user } = useUserStore()
  if (!user) return <Navigate to="/login" replace />
  return children
}

function RequireAdmin({ children }) {
  const { user } = useUserStore()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin' && user.role !== 'staff') return <Navigate to="/" replace />
  return children
}

function RequireSuperAdmin({ children }) {
  const { user } = useUserStore()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/admin" replace />
  return children
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: '12px', padding: '12px 20px', fontSize: '14px', maxWidth: '400px' },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/scenics" element={<ScenicList />} />
            <Route path="/scenics/:id" element={<ScenicDetail />} />
            <Route path="/announcements" element={<Announcements />} />
            <Route path="/announcements/:id" element={<AnnouncementDetail />} />
            <Route path="/facilities" element={<FacilitiesPage />} />
            <Route path="/my-orders" element={<RequireAuth><MyOrders /></RequireAuth>} />
            <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
          </Route>

          <Route path="/admin" element={<RequireAdmin><AdminLayout /></RequireAdmin>}>
            <Route index element={<Dashboard />} />
            <Route path="scenics" element={<ScenicManage />} />
            <Route path="tickets" element={<TicketManage />} />
            <Route path="orders" element={<OrderManage />} />
            <Route path="reviews" element={<ReviewManage />} />
            <Route path="announcements" element={<AnnouncementManage />} />
            <Route path="facilities" element={<FacilityManage />} />
            <Route path="users" element={<RequireSuperAdmin><UserManage /></RequireSuperAdmin>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
