from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Announcement
from app.schemas import ApiResponse, AnnouncementCreate, AnnouncementUpdate
from app.auth import get_admin_user, get_current_user
from app.logger import log

router = APIRouter(prefix="/api/announcements", tags=["公告管理"])


@router.get("/public", response_model=ApiResponse)
def public_announcements(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    category: str = Query(""),
    db: Session = Depends(get_db)
):
    query = db.query(Announcement).filter(Announcement.status == 1)
    if category:
        query = query.filter(Announcement.category == category)
    total = query.count()
    items = query.order_by(Announcement.is_top.desc(), Announcement.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return ApiResponse(data={
        "total": total,
        "list": [{
            "id": a.id,
            "title": a.title,
            "content": a.content,
            "category": a.category,
            "cover_image": a.cover_image,
            "is_top": a.is_top,
            "created_at": a.created_at.strftime("%Y-%m-%d %H:%M:%S") if a.created_at else ""
        } for a in items]
    })


@router.get("/list", response_model=ApiResponse)
def list_announcements(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    keyword: str = Query(""),
    category: str = Query(""),
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    query = db.query(Announcement)
    if keyword:
        query = query.filter(Announcement.title.contains(keyword))
    if category:
        query = query.filter(Announcement.category == category)
    total = query.count()
    items = query.order_by(Announcement.is_top.desc(), Announcement.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return ApiResponse(data={
        "total": total,
        "list": [{
            "id": a.id,
            "title": a.title,
            "content": a.content,
            "category": a.category,
            "cover_image": a.cover_image,
            "is_top": a.is_top,
            "status": a.status,
            "author_id": a.author_id,
            "created_at": a.created_at.strftime("%Y-%m-%d %H:%M:%S") if a.created_at else "",
            "updated_at": a.updated_at.strftime("%Y-%m-%d %H:%M:%S") if a.updated_at else ""
        } for a in items]
    })


@router.get("/{ann_id}", response_model=ApiResponse)
def get_announcement(ann_id: int, db: Session = Depends(get_db)):
    ann = db.query(Announcement).filter(Announcement.id == ann_id, Announcement.status == 1).first()
    if not ann:
        return ApiResponse(code=404, message="公告不存在")
    return ApiResponse(data={
        "id": ann.id,
        "title": ann.title,
        "content": ann.content,
        "category": ann.category,
        "cover_image": ann.cover_image,
        "is_top": ann.is_top,
        "status": ann.status,
        "created_at": ann.created_at.strftime("%Y-%m-%d %H:%M:%S") if ann.created_at else ""
    })


@router.post("", response_model=ApiResponse)
def create_announcement(req: AnnouncementCreate, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    ann = Announcement(**req.model_dump(), author_id=admin.id)
    db.add(ann)
    db.commit()
    db.refresh(ann)
    log.info(f"管理员 {admin.username} 创建公告: {ann.title}")
    return ApiResponse(message="创建成功", data={"id": ann.id})


@router.put("/{ann_id}", response_model=ApiResponse)
def update_announcement(ann_id: int, req: AnnouncementUpdate, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    ann = db.query(Announcement).filter(Announcement.id == ann_id).first()
    if not ann:
        return ApiResponse(code=404, message="公告不存在")
    update_data = req.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if value is not None:
            setattr(ann, key, value)
    db.commit()
    log.info(f"管理员 {admin.username} 更新公告: {ann.title}")
    return ApiResponse(message="更新成功")


@router.delete("/{ann_id}", response_model=ApiResponse)
def delete_announcement(ann_id: int, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    ann = db.query(Announcement).filter(Announcement.id == ann_id).first()
    if not ann:
        return ApiResponse(code=404, message="公告不存在")
    db.delete(ann)
    db.commit()
    log.info(f"管理员 {admin.username} 删除公告: {ann.title}")
    return ApiResponse(message="删除成功")
