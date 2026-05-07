from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import TicketType, Scenic, Order
from app.schemas import ApiResponse, TicketTypeCreate, TicketTypeUpdate
from app.auth import get_admin_user
from app.logger import log

router = APIRouter(prefix="/api/tickets", tags=["门票管理"])


@router.get("/list", response_model=ApiResponse)
def list_tickets(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    scenic_id: int = Query(0),
    keyword: str = Query(""),
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    query = db.query(TicketType)
    if scenic_id > 0:
        query = query.filter(TicketType.scenic_id == scenic_id)
    if keyword:
        query = query.filter(TicketType.name.contains(keyword))
    total = query.count()
    tickets = query.order_by(TicketType.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return ApiResponse(data={
        "total": total,
        "list": [{
            "id": t.id,
            "scenic_id": t.scenic_id,
            "scenic_name": t.scenic.name if t.scenic else "",
            "name": t.name,
            "price": t.price,
            "original_price": t.original_price,
            "description": t.description,
            "stock": t.stock,
            "daily_limit": t.daily_limit,
            "status": t.status,
            "created_at": t.created_at.strftime("%Y-%m-%d %H:%M:%S") if t.created_at else ""
        } for t in tickets]
    })


@router.post("", response_model=ApiResponse)
def create_ticket(req: TicketTypeCreate, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    scenic = db.query(Scenic).filter(Scenic.id == req.scenic_id).first()
    if not scenic:
        return ApiResponse(code=400, message="关联的景点不存在")
    ticket = TicketType(**req.model_dump())
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    log.info(f"管理员 {admin.username} 创建票种: {ticket.name} (景点: {scenic.name})")
    return ApiResponse(message="创建成功", data={"id": ticket.id})


@router.put("/{ticket_id}", response_model=ApiResponse)
def update_ticket(ticket_id: int, req: TicketTypeUpdate, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    ticket = db.query(TicketType).filter(TicketType.id == ticket_id).first()
    if not ticket:
        return ApiResponse(code=404, message="票种不存在")
    update_data = req.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        if value is not None:
            setattr(ticket, key, value)
    db.commit()
    log.info(f"管理员 {admin.username} 更新票种: {ticket.name}")
    return ApiResponse(message="更新成功")


@router.delete("/{ticket_id}", response_model=ApiResponse)
def delete_ticket(ticket_id: int, admin=Depends(get_admin_user), db: Session = Depends(get_db)):
    ticket = db.query(TicketType).filter(TicketType.id == ticket_id).first()
    if not ticket:
        return ApiResponse(code=404, message="票种不存在")
    order_count = db.query(Order).filter(Order.ticket_type_id == ticket_id).count()
    if order_count > 0:
        return ApiResponse(code=400, message=f"该票种有 {order_count} 个关联订单，无法删除")
    db.delete(ticket)
    db.commit()
    log.info(f"管理员 {admin.username} 删除票种: {ticket.name}")
    return ApiResponse(message="删除成功")
