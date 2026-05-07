import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Star, MapPin, Clock, Ticket, ArrowLeft, User, Building2, Send } from 'lucide-react'
import api from '../utils/request'
import useUserStore from '../stores/userStore'
import Modal from '../components/Modal'
import toast from 'react-hot-toast'

export default function ScenicDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useUserStore()
  const [scenic, setScenic] = useState(null)
  const [reviews, setReviews] = useState([])
  const [reviewTotal, setReviewTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showBooking, setShowBooking] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [bookForm, setBookForm] = useState({ quantity: 1, visit_date: '', contact_name: '', contact_phone: '' })
  const [bookLoading, setBookLoading] = useState(false)
  const [showReview, setShowReview] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 5, content: '' })

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, rRes] = await Promise.all([
          api.get(`/scenics/${id}`),
          api.get(`/reviews/scenic/${id}`, { params: { page: 1, page_size: 10 } })
        ])
        setScenic(sRes.data)
        setReviews(rRes.data.list || [])
        setReviewTotal(rRes.data.total || 0)
      } catch {} finally { setLoading(false) }
    }
    load()
  }, [id])

  const handleBook = (ticket) => {
    if (!user) { navigate('/login'); return }
    setSelectedTicket(ticket)
    setBookForm({ quantity: 1, visit_date: '', contact_name: user.nickname || '', contact_phone: user.phone || '' })
    setShowBooking(true)
  }

  const submitOrder = async () => {
    if (!bookForm.visit_date) { toast.error('请选择游览日期'); return }
    if (!bookForm.contact_name.trim()) { toast.error('请填写联系人'); return }
    if (!bookForm.contact_phone.trim()) { toast.error('请填写联系电话'); return }
    if (!/^1[3-9]\d{9}$/.test(bookForm.contact_phone)) { toast.error('联系电话格式不正确'); return }
    setBookLoading(true)
    try {
      const res = await api.post('/orders', { ticket_type_id: selectedTicket.id, ...bookForm })
      const orderId = res.data.id
      await api.post(`/orders/${orderId}/pay`)
      toast.success('购票成功')
      setShowBooking(false)
      navigate('/my-orders')
    } catch {} finally { setBookLoading(false) }
  }

  const submitReview = async () => {
    if (!user) { navigate('/login'); return }
    if (!reviewForm.content.trim()) { toast.error('请填写评价内容'); return }
    try {
      await api.post('/reviews', { scenic_id: parseInt(id), ...reviewForm })
      toast.success('评价成功')
      setShowReview(false)
      const rRes = await api.get(`/reviews/scenic/${id}`, { params: { page: 1, page_size: 10 } })
      setReviews(rRes.data.list || [])
      setReviewTotal(rRes.data.total || 0)
      const sRes = await api.get(`/scenics/${id}`)
      setScenic(sRes.data)
    } catch {}
  }

  const facilityIcons = { parking: '🅿️', restaurant: '🍽️', restroom: '🚻', shop: '🛍️', medical: '🏥', service: '📋' }
  const getScenicImage = (id) => `/images/scenic-${id}.png`

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>
  if (!scenic) return <div className="text-center py-20 text-gray-500">景点不存在</div>

  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6 text-sm"><ArrowLeft className="w-4 h-4" /> 返回</button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card overflow-hidden">
            <div className="h-64 md:h-80 relative overflow-hidden">
              <img src={getScenicImage(scenic.id)} alt={scenic.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-6">
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{scenic.name}</h1>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{scenic.location}</span>
                    <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{scenic.opening_hours}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1.5 rounded-lg">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <span className="text-lg font-bold text-yellow-700">{scenic.rating}</span>
                  <span className="text-xs text-yellow-600 ml-1">({scenic.review_count}条)</span>
                </div>
              </div>
              <div className="mt-6">
                <h3 className="font-semibold text-gray-900 mb-2">景点介绍</h3>
                <p className="text-gray-600 leading-relaxed whitespace-pre-line">{scenic.description}</p>
              </div>
            </div>
          </div>

          {scenic.facilities?.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Building2 className="w-5 h-5 text-primary-600" /> 配套设施</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {scenic.facilities.map(f => (
                  <div key={f.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <span className="text-xl">{facilityIcons[f.type] || '📍'}</span>
                    <div><p className="font-medium text-sm text-gray-900">{f.name}</p><p className="text-xs text-gray-500">{f.location}</p></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">游客评价 ({reviewTotal})</h3>
              <button onClick={() => { if (!user) navigate('/login'); else setShowReview(true) }} className="btn-primary text-sm py-1.5 px-4">写评价</button>
            </div>
            {reviews.length === 0 ? (
              <p className="text-center text-gray-400 py-8">暂无评价，来做第一个评价者吧</p>
            ) : (
              <div className="space-y-4">
                {reviews.map(r => (
                  <div key={r.id} className="flex gap-3 p-4 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center shrink-0"><User className="w-5 h-5 text-primary-600" /></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm text-gray-900">{r.username}</span>
                        <span className="text-xs text-gray-400">{r.created_at}</span>
                      </div>
                      <div className="flex items-center gap-0.5 mt-1">
                        {[1,2,3,4,5].map(i => <Star key={i} className={`w-3.5 h-3.5 ${i <= r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />)}
                      </div>
                      <p className="text-sm text-gray-600 mt-2">{r.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-6 sticky top-24">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Ticket className="w-5 h-5 text-primary-600" /> 门票预订</h3>
            {scenic.ticket_types?.filter(t => t.status === 1).length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">暂无可购票种</p>
            ) : (
              <div className="space-y-3">
                {scenic.ticket_types?.filter(t => t.status === 1).map(t => (
                  <div key={t.id} className="border border-gray-100 rounded-xl p-4 hover:border-primary-200 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{t.name}</p>
                        {t.description && <p className="text-xs text-gray-500 mt-1">{t.description}</p>}
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary-600">¥{t.price}</p>
                        {t.original_price > t.price && <p className="text-xs text-gray-400 line-through">¥{t.original_price}</p>}
                      </div>
                    </div>
                    <button onClick={() => handleBook(t)} className="w-full btn-primary mt-3 text-sm py-2">立即预订</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal open={showBooking} onClose={() => setShowBooking(false)} title="预订门票">
        {selectedTicket && (
          <div className="space-y-4">
            <div className="bg-primary-50 rounded-lg p-4">
              <p className="font-medium text-primary-800">{scenic.name} - {selectedTicket.name}</p>
              <p className="text-primary-600 font-bold text-lg mt-1">¥{selectedTicket.price} / 张</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">游览日期 <span className="text-red-500">*</span></label>
              <input type="date" min={minDate} className="input-field" value={bookForm.visit_date} onChange={e => setBookForm({...bookForm, visit_date: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">购票数量</label>
              <select className="select-field" value={bookForm.quantity} onChange={e => setBookForm({...bookForm, quantity: parseInt(e.target.value)})}>
                {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n} 张</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">联系人 <span className="text-red-500">*</span></label>
              <input className="input-field" placeholder="请输入联系人姓名" value={bookForm.contact_name} onChange={e => setBookForm({...bookForm, contact_name: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">联系电话 <span className="text-red-500">*</span></label>
              <input className="input-field" placeholder="请输入手机号" value={bookForm.contact_phone} onChange={e => setBookForm({...bookForm, contact_phone: e.target.value})} />
            </div>
            <div className="bg-gray-50 rounded-lg p-4 flex items-center justify-between">
              <span className="text-gray-600">合计</span>
              <span className="text-2xl font-bold text-primary-600">¥{(selectedTicket.price * bookForm.quantity).toFixed(2)}</span>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowBooking(false)} className="btn-secondary flex-1">取消</button>
              <button onClick={submitOrder} disabled={bookLoading} className="btn-primary flex-1">{bookLoading ? '提交中...' : '确认预订'}</button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={showReview} onClose={() => setShowReview(false)} title="写评价">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">评分</label>
            <div className="flex items-center gap-1">
              {[1,2,3,4,5].map(i => (
                <button key={i} onClick={() => setReviewForm({...reviewForm, rating: i})}>
                  <Star className={`w-8 h-8 cursor-pointer transition-colors ${i <= reviewForm.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 hover:text-yellow-300'}`} />
                </button>
              ))}
              <span className="ml-2 text-sm text-gray-500">{['','很差','较差','一般','满意','非常满意'][reviewForm.rating]}</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">评价内容</label>
            <textarea className="input-field h-32 resize-none" placeholder="分享您的游览体验..." value={reviewForm.content} onChange={e => setReviewForm({...reviewForm, content: e.target.value})} maxLength={500} />
            <p className="text-xs text-gray-400 text-right mt-1">{reviewForm.content.length}/500</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowReview(false)} className="btn-secondary flex-1">取消</button>
            <button onClick={submitReview} className="btn-primary flex-1 flex items-center justify-center gap-1"><Send className="w-4 h-4" /> 提交评价</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
