import { useState, useEffect } from 'react'
import { Building2 } from 'lucide-react'
import api from '../utils/request'

const typeLabels = { parking: '停车场', restaurant: '餐饮', restroom: '卫生间', shop: '商店', medical: '医疗', service: '服务中心', other: '其他' }
const typeIcons = { parking: '🅿️', restaurant: '🍽️', restroom: '🚻', shop: '🛍️', medical: '🏥', service: '📋', other: '📍' }

export default function FacilitiesPage() {
  const [facilities, setFacilities] = useState([])
  const [type, setType] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.get('/facilities/public', { params: { type } })
      .then(res => setFacilities(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [type])

  const types = ['', 'parking', 'restaurant', 'restroom', 'shop', 'medical', 'service']

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">服务设施</h1>
      <p className="text-gray-500 mb-6">景区配套服务设施一览</p>

      <div className="flex gap-2 mb-8 flex-wrap">
        {types.map(t => (
          <button key={t} onClick={() => setType(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${type === t ? 'bg-primary-600 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {t ? `${typeIcons[t]} ${typeLabels[t]}` : '全部'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="card p-5 animate-pulse"><div className="h-5 bg-gray-200 rounded w-1/2 mb-3" /><div className="h-4 bg-gray-100 rounded w-full" /></div>)}
        </div>
      ) : facilities.length === 0 ? (
        <div className="text-center py-20"><Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" /><p className="text-gray-500">暂无设施信息</p></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {facilities.map(f => (
            <div key={f.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3">
                <span className="text-2xl">{typeIcons[f.type] || '📍'}</span>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900">{f.name}</h3>
                  <p className="text-xs text-primary-600 mt-0.5">{typeLabels[f.type]}{f.scenic_name ? ` · ${f.scenic_name}` : ''}</p>
                  <p className="text-sm text-gray-500 mt-2">{f.location}</p>
                  {f.description && <p className="text-sm text-gray-400 mt-1">{f.description}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
