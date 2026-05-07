import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Megaphone } from 'lucide-react'
import api from '../utils/request'
import Pagination from '../components/Pagination'

export default function Announcements() {
  const navigate = useNavigate()
  const [list, setList] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [category, setCategory] = useState('')

  useEffect(() => {
    api.get('/announcements/public', { params: { page, page_size: 10, category } })
      .then(res => { setList(res.data.list || []); setTotal(res.data.total || 0) })
      .catch(() => {})
  }, [page, category])

  const cats = ['', '通知', '公告', '活动']

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">景区公告</h1>
      <p className="text-gray-500 mb-6">了解景区最新动态和通知</p>

      <div className="flex gap-2 mb-6">
        {cats.map(c => (
          <button key={c} onClick={() => { setCategory(c); setPage(1) }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${category === c ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {c || '全部'}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="text-center py-20"><Megaphone className="w-16 h-16 text-gray-300 mx-auto mb-4" /><p className="text-gray-500">暂无公告</p></div>
      ) : (
        <>
          <div className="space-y-4">
            {list.map(a => (
              <div key={a.id} onClick={() => navigate(`/announcements/${a.id}`)} className="card p-6 cursor-pointer hover:shadow-md transition-all group">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded">{a.category}</span>
                  {a.is_top && <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded">置顶</span>}
                </div>
                <h3 className="font-semibold text-lg text-gray-900 group-hover:text-primary-600 transition-colors">{a.title}</h3>
                <p className="text-sm text-gray-500 mt-2 line-clamp-2">{a.content}</p>
                <p className="text-xs text-gray-400 mt-3">{a.created_at}</p>
              </div>
            ))}
          </div>
          <Pagination page={page} total={total} pageSize={10} onChange={setPage} />
        </>
      )}
    </div>
  )
}
