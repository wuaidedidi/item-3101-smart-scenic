import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mountain, Star, MapPin, Clock, ArrowRight, Megaphone, Ticket } from 'lucide-react'
import api from '../utils/request'

export default function Home() {
  const navigate = useNavigate()
  const [scenics, setScenics] = useState([])
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, aRes] = await Promise.all([
          api.get('/scenics/public', { params: { page: 1, page_size: 6 } }),
          api.get('/announcements/public', { params: { page: 1, page_size: 3 } })
        ])
        setScenics(sRes.data.list || [])
        setAnnouncements(aRes.data.list || [])
      } catch {} finally { setLoading(false) }
    }
    load()
  }, [])

  const getScenicImage = (id) => `/images/scenic-${id}.png`

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="/images/hero-bg.png" alt="景区全景" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm rounded-full px-4 py-1.5 mb-6">
              <Mountain className="w-4 h-4 text-white" />
              <span className="text-sm text-white/90 font-medium">智慧景区 · 尊享体验</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              探索自然之美<br />
              <span className="text-primary-200">感受山水灵韵</span>
            </h1>
            <p className="text-lg text-white/70 leading-relaxed mb-8 max-w-lg">
              融合智慧科技与自然美景，为您打造沉浸式旅游体验。在线购票、智能导览、实时服务，让每一次旅行都精彩纷呈。
            </p>
            <div className="flex flex-wrap gap-4">
              <button onClick={() => navigate('/scenics')} className="bg-white text-primary-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-all active:scale-95 shadow-lg shadow-black/10">
                浏览景点
              </button>
              <button onClick={() => navigate('/announcements')} className="bg-white/15 backdrop-blur-sm text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/25 transition-all active:scale-95 border border-white/20">
                最新公告
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: Ticket, title: '在线购票', desc: '快速便捷，无需排队' },
            { icon: MapPin, title: '智能导览', desc: '精准定位，路线推荐' },
            { icon: Star, title: '真实评价', desc: '游客分享，真实体验' },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
                <item.icon className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{item.title}</h3>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">热门景点</h2>
            <p className="text-gray-500 mt-1">精选景区必游景点推荐</p>
          </div>
          <button onClick={() => navigate('/scenics')} className="flex items-center gap-1 text-primary-600 hover:text-primary-700 font-medium text-sm">
            查看全部 <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="card animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-2/3" />
                  <div className="h-4 bg-gray-100 rounded w-full" />
                  <div className="h-4 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scenics.map(s => (
              <div
                key={s.id}
                onClick={() => navigate(`/scenics/${s.id}`)}
                className="card cursor-pointer group hover:shadow-lg transition-all duration-300"
              >
                <div className="h-48 relative overflow-hidden">
                  <img src={getScenicImage(s.id)} alt={s.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-2.5 py-1 text-xs font-medium text-gray-700">
                    {s.category}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-lg text-gray-900 group-hover:text-primary-600 transition-colors">{s.name}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{s.description}</p>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm font-medium text-gray-700">{s.rating}</span>
                      <span className="text-xs text-gray-400 ml-1">({s.review_count}条评价)</span>
                    </div>
                    {s.ticket_types && s.ticket_types.length > 0 && (
                      <span className="text-primary-600 font-semibold">
                        ¥{Math.min(...s.ticket_types.map(t => t.price))}起
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {announcements.length > 0 && (
        <section className="bg-white border-y border-gray-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">景区公告</h2>
                <p className="text-gray-500 mt-1">了解景区最新动态</p>
              </div>
              <button onClick={() => navigate('/announcements')} className="flex items-center gap-1 text-primary-600 hover:text-primary-700 font-medium text-sm">
                更多公告 <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {announcements.map(a => (
                <div
                  key={a.id}
                  onClick={() => navigate(`/announcements/${a.id}`)}
                  className="card p-5 cursor-pointer hover:shadow-md transition-all group"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Megaphone className="w-4 h-4 text-primary-600" />
                    <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded">{a.category}</span>
                    {a.is_top && <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded">置顶</span>}
                  </div>
                  <h3 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-1">{a.title}</h3>
                  <p className="text-sm text-gray-500 mt-2 line-clamp-2">{a.content}</p>
                  <p className="text-xs text-gray-400 mt-3">{a.created_at}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
