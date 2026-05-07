from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Scenic, TicketType
from app.schemas import ApiResponse, ScenicCreate, ScenicUpdate
from app.auth import get_admin_user, get_current_user
from app.logger import log

router = APIRouter(prefix="/api/scenics", tags=["景点管理"])


@router.get("/list", response_model=ApiResponse)
def list_scenics(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    keyword: str = Query(""),
    category: str = Query(""),
    status: int = Query(-1),
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    query = db.query(Scenic)
    if keyword:
        query = query.filter(Scenic.name.contains(keyword))
    if category:
        query = query.filter(Scenic.category == category)
    if status >= 0:
        query = query.filter(Scenic.status == status)
    total = query.count()
    scenics = query.order_by(Scenic.sort_order.desc(), Scenic.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return ApiResponse(data={
        "total": total,
        "list": [{
            "id": s.id,
            "name": s.name,
            "category": s.category,
            "description": s.description,
            "location": s.location,
            "opening_hours": s.opening_hours,
            "cover_image": s.cover_image,
            "images": s.images,
            "rating": s.rating,
            "review_count": s.review_count,
            "status": s.status,
            "sort_order": s.sort_order,
            "ticket_types": [{
                "id": t.id,
                "name": t.name,
                "price": t.price,
                "original_price": t.original_price
            } for t in s.ticket_types if t.status == 1],
            "created_at": s.created_at.strftime("%Y-%m-%d %H:%M:%S") if s.created_at else ""
        } for s in scenics]
    })


@router.get("/public", response_model=ApiResponse)
def public_scenics(
    page: int = Query(1, ge=1),
    page_size: int = Query(12, ge=1, le=50),
    keyword: str = Query(""),
    category: str = Query(""),
    db: Session = Depends(get_db)
):
    query = db.query(Scenic).filter(Scenic.status == 1)
    if keyword:
        query = query.filter(Scenic.name.contains(keyword))
    if category:
        query = query.filter(Scenic.category == category)
    total = query.count()
    scenics = query.order_by(Scenic.sort_order.desc(), Scenic.rating.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return ApiResponse(data={
        "total": total,
        "list": [{
            "id": s.id,
            "name": s.name,
            "category": s.category,
            "description": s.description,
            "location": s.location,
            "opening_hours": s.opening_hours,
            "cover_image": s.cover_image,
            "rating": s.rating,
            "review_count": s.review_count,
            "ticket_types": [{
                "id": t.id,
                "name": t.name,
                "price": t.price,
                "original_price": t.original_price
            } for t in s.ticket_types if t.status == 1]
        } for s in scenics]
    })


@router.get("/categories", response_model=ApiResponse)
def get_categories(db: Session = Depends(get_db)):
    cats = db.query(Scenic.category).distinct().all()
    return ApiResponse(data=[c[0] for c in cats if c[0]])


@router.get("/{scenic_id}", response_model=ApiResponse)
def get_scenic(scenic_id: int, db: Session = Depends(get_db)):
    scenic = db.query(Scenic).filter(Scenic.id == scenic_id).first()
    if not scenic:
        return ApiResponse(code=404, message="景点不存在")
    return ApiResponse(data={
        "id": scenic.id,
        "name": scenic.name,
        "category": scenic.category,
        "description": scenic.description,
        "location": scenic.location,
        "opening_hours": scenic.opening_hours,
        "cover_image": scenic.cover_image,
        "images": scenic.images,
        "rating": scenic.rating,
        "review_count": scenic.review_count,
        "status": scenic.status,
        "sort_order": scenic.sort_order,
        "ticket_types": [{
            "id": t.id,
            "name": t.name,
            "price": t.price,
            "original_price": t.original_price,
            "description": t.description,
            "stock": t.stock,
            "daily_limit": t.daily_limit,
            "status": t.status
        } for t in scenic.ticket_types],
        "facilities": [{
            "id": f.id,
            "name": f.name,
            "type": f.type,
            "location": f.location,
            "description": f.description
        } for f in scenic.facilities if f.status == 1],
        "created_at": scenic.created_at.strftime("%Y-%m-%d %H:%M:%S") if scenic.created_at else ""
    })


@router.post("", response_model=ApiResponse)
def create_scenic(req: ScenicCreate, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    scenic = Scenic(**req.model_dump())
    db.add(scenic)
    db.commit()
    db.refresh(scenic)
    log.info(f"管理员 {admin.username} 创建景点: {scenic.name}")
    return ApiResponse(message="创建成功", data={"id": scenic.id})


@router.put("/{scenic_id}", response_model=ApiResponse)
def update_scenic(scenic_id: int, req: ScenicUpdate, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    scenic = db.query(Scenic).filter(Scenic.id == scenic_id).first()
    if not scenic:
        return ApiResponse(code=404, message="景点不存在")
    update_data = req.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if value is not None:
            setattr(scenic, key, value)
    db.commit()
    log.info(f"管理员 {admin.username} 更新景点: {scenic.name}")
    return ApiResponse(message="更新成功")


@router.delete("/{scenic_id}", response_model=ApiResponse)
def delete_scenic(scenic_id: int, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    scenic = db.query(Scenic).filter(Scenic.id == scenic_id).first()
    if not scenic:
        return ApiResponse(code=404, message="景点不存在")
    ticket_count = len(scenic.ticket_types)
    review_count = len(scenic.reviews)
    if ticket_count > 0:
        return ApiResponse(code=400, message=f"该景点下有 {ticket_count} 个票种，请先删除相关票种")
    if review_count > 0:
        return ApiResponse(code=400, message=f"该景点下有 {review_count} 条评价，无法直接删除")
    db.delete(scenic)
    db.commit()
    log.info(f"管理员 {admin.username} 删除景点: {scenic.name}")
    return ApiResponse(message="删除成功")
