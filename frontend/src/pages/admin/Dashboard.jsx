import { useState, useEffect } from 'react'
import { Users, Mountain, ShoppingCart, DollarSign, MessageSquare, Megaphone, Building2, TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import api from '../../utils/request'

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [trend, setTrend] = useState([])
  const [orderStatus, setOrderStatus] = useState([])
  const [ranking, setRanking] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, tRes, osRes, rRes] = await Promise.all([
          api.get('/stats/overview'),
          api.get('/stats/order-trend'),
          api.get('/stats/order-status'),
          api.get('/stats/scenic-ranking')
        ])
        setStats(sRes.data)
        setTrend(tRes.data || [])
        setOrderStatus(osRes.data || [])
        setRanking(rRes.data || [])
      } catch {} finally { setLoading(false) }
    }
    load()
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>

  const cards = [
    { label: '总用户数', value: stats?.total_users, icon: Users, color: 'bg-blue-500' },
    { label: '在线景点', value: stats?.total_scenics, icon: Mountain, color: 'bg-green-500' },
    { label: '总订单数', value: stats?.total_orders, icon: ShoppingCart, color: 'bg-amber-500' },
    { label: '总收入(元)', value: `¥${stats?.total_revenue?.toLocaleString()}`, icon: DollarSign, color: 'bg-rose-500' },
    { label: '评价总数', value: stats?.total_reviews, icon: MessageSquare, color: 'bg-indigo-500' },
    { label: '公告数量', value: stats?.total_announcements, icon: Megaphone, color: 'bg-cyan-500' },
    { label: '服务设施', value: stats?.total_facilities, icon: Building2, color: 'bg-teal-500' },
    { label: '今日订单', value: stats?.today_orders, icon: TrendingUp, color: 'bg-orange-500' },
  ]

  return (
    <div className="space-y-6">
      <h1 className="page-title">数据概览</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{c.label}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{c.value}</p>
              </div>
              <div className={`${c.color} w-10 h-10 rounded-xl flex items-center justify-center`}>
                <c.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">近7日订单趋势</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="orders" fill="#10b981" radius={[4,4,0,0]} name="订单数" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">订单状态分布</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={orderStatus.filter(d => d.count > 0)} dataKey="count" nameKey="label" cx="50%" cy="50%" outerRadius={100} label={({ label, percent }) => `${label} ${(percent * 100).toFixed(0)}%`}>
                {orderStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4">景点排行</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 px-4 font-medium text-gray-500">排名</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">景点名称</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">评分</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">评价数</th>
                <th className="text-left py-3 px-4 font-medium text-gray-500">订单数</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((s, i) => (
                <tr key={s.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-3 px-4"><span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${i < 3 ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-500'}`}>{i + 1}</span></td>
                  <td className="py-3 px-4 font-medium text-gray-900">{s.name}</td>
                  <td className="py-3 px-4 text-yellow-600 font-medium">{s.rating}</td>
                  <td className="py-3 px-4 text-gray-600">{s.review_count}</td>
                  <td className="py-3 px-4 text-gray-600">{s.order_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
