from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import Review, Scenic, User
from app.schemas import ApiResponse, ReviewCreate
from app.auth import get_current_user, get_admin_user
from app.logger import log

router = APIRouter(prefix="/api/reviews", tags=["评价管理"])


@router.post("", response_model=ApiResponse)
def create_review(req: ReviewCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    scenic = db.query(Scenic).filter(Scenic.id == req.scenic_id).first()
    if not scenic:
        return ApiResponse(code=400, message="景点不存在")
    existing = db.query(Review).filter(
        Review.user_id == current_user.id,
        Review.scenic_id == req.scenic_id
    ).first()
    if existing:
        return ApiResponse(code=400, message="您已评价过该景点")
    review = Review(
        user_id=current_user.id,
        scenic_id=req.scenic_id,
        rating=req.rating,
        content=req.content
    )
    db.add(review)
    db.commit()
    avg_rating = db.query(func.avg(Review.rating)).filter(
        Review.scenic_id == req.scenic_id, Review.status == 1
    ).scalar() or 5.0
    count = db.query(Review).filter(Review.scenic_id == req.scenic_id, Review.status == 1).count()
    scenic.rating = round(float(avg_rating), 1)
    scenic.review_count = count
    db.commit()
    log.info(f"用户 {current_user.username} 评价景点 {scenic.name}: {req.rating}分")
    return ApiResponse(message="评价成功")


@router.get("/scenic/{scenic_id}", response_model=ApiResponse)
def scenic_reviews(
    scenic_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db)
):
    query = db.query(Review).filter(Review.scenic_id == scenic_id, Review.status == 1)
    total = query.count()
    reviews = query.order_by(Review.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return ApiResponse(data={
        "total": total,
        "list": [{
            "id": r.id,
            "username": r.user.nickname or r.user.username if r.user else "匿名用户",
            "avatar": r.user.avatar if r.user else "",
            "rating": r.rating,
            "content": r.content,
            "created_at": r.created_at.strftime("%Y-%m-%d %H:%M:%S") if r.created_at else ""
        } for r in reviews]
    })


@router.get("/list", response_model=ApiResponse)
def list_reviews(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    scenic_id: int = Query(0),
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    query = db.query(Review)
    if scenic_id > 0:
        query = query.filter(Review.scenic_id == scenic_id)
    total = query.count()
    reviews = query.order_by(Review.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return ApiResponse(data={
        "total": total,
        "list": [{
            "id": r.id,
            "user_id": r.user_id,
            "username": r.user.nickname or r.user.username if r.user else "",
            "scenic_id": r.scenic_id,
            "scenic_name": r.scenic.name if r.scenic else "",
            "rating": r.rating,
            "content": r.content,
            "status": r.status,
            "created_at": r.created_at.strftime("%Y-%m-%d %H:%M:%S") if r.created_at else ""
        } for r in reviews]
    })


@router.put("/{review_id}/status", response_model=ApiResponse)
def update_review_status(
    review_id: int,
    status: int = Query(...),
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        return ApiResponse(code=404, message="评价不存在")
    review.status = status
    db.commit()
    scenic = db.query(Scenic).filter(Scenic.id == review.scenic_id).first()
    if scenic:
        avg_rating = db.query(func.avg(Review.rating)).filter(
            Review.scenic_id == scenic.id, Review.status == 1
        ).scalar() or 5.0
        count = db.query(Review).filter(Review.scenic_id == scenic.id, Review.status == 1).count()
        scenic.rating = round(float(avg_rating), 1)
        scenic.review_count = count
        db.commit()
    log.info(f"管理员 {admin.username} 更新评价 {review_id} 状态为 {status}")
    return ApiResponse(message="更新成功")


@router.delete("/{review_id}", response_model=ApiResponse)
def delete_review(review_id: int, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        return ApiResponse(code=404, message="评价不存在")
    scenic_id = review.scenic_id
    db.delete(review)
    db.commit()
    scenic = db.query(Scenic).filter(Scenic.id == scenic_id).first()
    if scenic:
        avg_rating = db.query(func.avg(Review.rating)).filter(
            Review.scenic_id == scenic_id, Review.status == 1
        ).scalar() or 5.0
        count = db.query(Review).filter(Review.scenic_id == scenic_id, Review.status == 1).count()
        scenic.rating = round(float(avg_rating), 1)
        scenic.review_count = count
        db.commit()
    log.info(f"管理员 {admin.username} 删除评价 {review_id}")
    return ApiResponse(message="删除成功")
