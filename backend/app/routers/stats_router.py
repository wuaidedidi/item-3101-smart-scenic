from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from app.database import get_db
from app.models import User, Scenic, Order, Review, Announcement, Facility
from app.schemas import ApiResponse
from app.auth import get_admin_user

router = APIRouter(prefix="/api/stats", tags=["数据统计"])


@router.get("/overview", response_model=ApiResponse)
def overview(admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    total_users = db.query(User).count()
    total_scenics = db.query(Scenic).filter(Scenic.status == 1).count()
    total_orders = db.query(Order).count()
    total_revenue = db.query(func.sum(Order.total_price)).filter(
        Order.status.in_(["paid", "used"])
    ).scalar() or 0
    total_reviews = db.query(Review).count()
    total_announcements = db.query(Announcement).filter(Announcement.status == 1).count()
    total_facilities = db.query(Facility).filter(Facility.status == 1).count()
    today = datetime.now().date()
    today_orders = db.query(Order).filter(
        func.date(Order.created_at) == today
    ).count()
    today_revenue = db.query(func.sum(Order.total_price)).filter(
        func.date(Order.created_at) == today,
        Order.status.in_(["paid", "used"])
    ).scalar() or 0
    return ApiResponse(data={
        "total_users": total_users,
        "total_scenics": total_scenics,
        "total_orders": total_orders,
        "total_revenue": round(float(total_revenue), 2),
        "total_reviews": total_reviews,
        "total_announcements": total_announcements,
        "total_facilities": total_facilities,
        "today_orders": today_orders,
        "today_revenue": round(float(today_revenue), 2)
    })


@router.get("/order-trend", response_model=ApiResponse)
def order_trend(admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    days = []
    today = datetime.now().date()
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        count = db.query(Order).filter(func.date(Order.created_at) == day).count()
        revenue = db.query(func.sum(Order.total_price)).filter(
            func.date(Order.created_at) == day,
            Order.status.in_(["paid", "used"])
        ).scalar() or 0
        days.append({
            "date": day.strftime("%m-%d"),
            "orders": count,
            "revenue": round(float(revenue), 2)
        })
    return ApiResponse(data=days)


@router.get("/scenic-ranking", response_model=ApiResponse)
def scenic_ranking(admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    scenics = db.query(Scenic).filter(Scenic.status == 1).order_by(Scenic.rating.desc()).limit(10).all()
    return ApiResponse(data=[{
        "id": s.id,
        "name": s.name,
        "rating": s.rating,
        "review_count": s.review_count,
        "order_count": db.query(Order).filter(Order.scenic_name == s.name).count()
    } for s in scenics])


@router.get("/order-status", response_model=ApiResponse)
def order_status_stats(admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    statuses = ["pending", "paid", "used", "cancelled", "refunded"]
    labels = {"pending": "待支付", "paid": "已支付", "used": "已使用", "cancelled": "已取消", "refunded": "已退款"}
    result = []
    for s in statuses:
        count = db.query(Order).filter(Order.status == s).count()
        result.append({"status": s, "label": labels[s], "count": count})
    return ApiResponse(data=result)


@router.get("/user-role", response_model=ApiResponse)
def user_role_stats(admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    roles = ["admin", "staff", "visitor"]
    labels = {"admin": "管理员", "staff": "工作人员", "visitor": "游客"}
    result = []
    for r in roles:
        count = db.query(User).filter(User.role == r).count()
        result.append({"role": r, "label": labels[r], "count": count})
    return ApiResponse(data=result)
