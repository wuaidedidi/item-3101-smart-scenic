import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Star, MapPin, Search } from 'lucide-react'
import api from '../utils/request'
import Pagination from '../components/Pagination'

export default function ScenicList() {
  const navigate = useNavigate()
  const [scenics, setScenics] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('')
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  const categoryIcons = { '自然风光': '🏞️', '人文景观': '🏛️', '休闲娱乐': '🎪', '历史古迹': '🏯' }
  const getScenicImage = (id) => `/images/scenic-${id}.png`

  useEffect(() => {
    api.get('/scenics/categories').then(res => setCategories(res.data || [])).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    api.get('/scenics/public', { params: { page, page_size: 9, keyword, category } })
      .then(res => { setScenics(res.data.list || []); setTotal(res.data.total || 0) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [page, keyword, category])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">景点浏览</h1>
        <p className="text-gray-500 mt-2">发现值得探索的美丽景点</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="搜索景点..."
            className="input-field pl-10"
            value={keyword}
            onChange={e => { setKeyword(e.target.value); setPage(1) }}
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => { setCategory(''); setPage(1) }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${!category ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
          >
            全部
          </button>
          {categories.map(c => (
            <button
              key={c}
              onClick={() => { setCategory(c); setPage(1) }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${category === c ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
            >
              {categoryIcons[c] || '📍'} {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="card animate-pulse">
              <div className="h-48 bg-gray-200" />
              <div className="p-5 space-y-3"><div className="h-5 bg-gray-200 rounded w-2/3" /><div className="h-4 bg-gray-100 rounded" /></div>
            </div>
          ))}
        </div>
      ) : scenics.length === 0 ? (
        <div className="text-center py-20">
          <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">暂无符合条件的景点</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scenics.map(s => (
              <div key={s.id} onClick={() => navigate(`/scenics/${s.id}`)} className="card cursor-pointer group hover:shadow-lg transition-all duration-300">
                <div className="h-48 relative overflow-hidden">
                  <img src={getScenicImage(s.id)} alt={s.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-2.5 py-1 text-xs font-medium text-gray-700">{s.category}</div>
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-lg text-gray-900 group-hover:text-primary-600 transition-colors">{s.name}</h3>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{s.description}</p>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-sm font-medium">{s.rating}</span>
                      <span className="text-xs text-gray-400 ml-1">({s.review_count})</span>
                    </div>
                    {s.ticket_types?.length > 0 && (
                      <span className="text-primary-600 font-semibold">¥{Math.min(...s.ticket_types.map(t => t.price))}起</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} total={total} pageSize={9} onChange={setPage} />
        </>
      )}
    </div>
  )
}
