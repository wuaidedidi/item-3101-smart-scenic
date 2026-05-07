import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Calendar, Tag } from 'lucide-react'
import api from '../utils/request'

export default function AnnouncementDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [ann, setAnn] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/announcements/${id}`)
      .then(res => setAnn(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
  if (!ann) return <div className="text-center py-20 text-gray-500">公告不存在</div>

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6 text-sm">
        <ArrowLeft className="w-4 h-4" /> 返回
      </button>
      <article className="card p-8">
        <div className="flex items-center gap-2 mb-4">
          <span className="flex items-center gap-1 text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded"><Tag className="w-3 h-3" />{ann.category}</span>
          {ann.is_top && <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded">置顶</span>}
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">{ann.title}</h1>
        <div className="flex items-center gap-1 text-sm text-gray-400 mb-8">
          <Calendar className="w-4 h-4" /> {ann.created_at}
        </div>
        <div className="prose prose-gray max-w-none">
          {ann.content.split('\n').map((p, i) => (
            <p key={i} className="text-gray-700 leading-relaxed mb-3">{p}</p>
          ))}
        </div>
      </article>
    </div>
  )
}
