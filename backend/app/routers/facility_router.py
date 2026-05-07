from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Facility
from app.schemas import ApiResponse, FacilityCreate, FacilityUpdate
from app.auth import get_admin_user
from app.logger import log

router = APIRouter(prefix="/api/facilities", tags=["设施管理"])


@router.get("/public", response_model=ApiResponse)
def public_facilities(
    scenic_id: int = Query(0),
    type: str = Query(""),
    db: Session = Depends(get_db)
):
    query = db.query(Facility).filter(Facility.status == 1)
    if scenic_id > 0:
        query = query.filter(Facility.scenic_id == scenic_id)
    if type:
        query = query.filter(Facility.type == type)
    items = query.all()
    return ApiResponse(data=[{
        "id": f.id,
        "name": f.name,
        "type": f.type,
        "location": f.location,
        "description": f.description,
        "scenic_id": f.scenic_id,
        "scenic_name": f.scenic.name if f.scenic else ""
    } for f in items])


@router.get("/list", response_model=ApiResponse)
def list_facilities(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    keyword: str = Query(""),
    type: str = Query(""),
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    query = db.query(Facility)
    if keyword:
        query = query.filter(Facility.name.contains(keyword))
    if type:
        query = query.filter(Facility.type == type)
    total = query.count()
    items = query.order_by(Facility.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return ApiResponse(data={
        "total": total,
        "list": [{
            "id": f.id,
            "name": f.name,
            "type": f.type,
            "location": f.location,
            "description": f.description,
            "status": f.status,
            "scenic_id": f.scenic_id,
            "scenic_name": f.scenic.name if f.scenic else "",
            "created_at": f.created_at.strftime("%Y-%m-%d %H:%M:%S") if f.created_at else ""
        } for f in items]
    })


@router.post("", response_model=ApiResponse)
def create_facility(req: FacilityCreate, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    facility = Facility(**req.model_dump())
    db.add(facility)
    db.commit()
    db.refresh(facility)
    log.info(f"管理员 {admin.username} 创建设施: {facility.name}")
    return ApiResponse(message="创建成功", data={"id": facility.id})


@router.put("/{facility_id}", response_model=ApiResponse)
def update_facility(facility_id: int, req: FacilityUpdate, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    facility = db.query(Facility).filter(Facility.id == facility_id).first()
    if not facility:
        return ApiResponse(code=404, message="设施不存在")
    update_data = req.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if value is not None:
            setattr(facility, key, value)
    db.commit()
    log.info(f"管理员 {admin.username} 更新设施: {facility.name}")
    return ApiResponse(message="更新成功")


@router.delete("/{facility_id}", response_model=ApiResponse)
def delete_facility(facility_id: int, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    facility = db.query(Facility).filter(Facility.id == facility_id).first()
    if not facility:
        return ApiResponse(code=404, message="设施不存在")
    db.delete(facility)
    db.commit()
    log.info(f"管理员 {admin.username} 删除设施: {facility.name}")
    return ApiResponse(message="删除成功")
