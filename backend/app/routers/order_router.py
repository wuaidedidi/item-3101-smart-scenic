import uuid
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Order, TicketType, User
from app.schemas import ApiResponse, OrderCreate
from app.auth import get_current_user, get_admin_user
from app.logger import log

router = APIRouter(prefix="/api/orders", tags=["订单管理"])


def generate_order_no():
    from datetime import datetime
    return datetime.now().strftime("%Y%m%d%H%M%S") + uuid.uuid4().hex[:8].upper()


@router.post("", response_model=ApiResponse)
def create_order(req: OrderCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ticket_type = db.query(TicketType).filter(TicketType.id == req.ticket_type_id).first()
    if not ticket_type:
        return ApiResponse(code=400, message="票种不存在")
    if ticket_type.status != 1:
        return ApiResponse(code=400, message="该票种暂不可购买")
    if ticket_type.stock < req.quantity:
        return ApiResponse(code=400, message="库存不足")
    scenic = ticket_type.scenic
    order = Order(
        order_no=generate_order_no(),
        user_id=current_user.id,
        ticket_type_id=ticket_type.id,
        scenic_name=scenic.name if scenic else "",
        ticket_name=ticket_type.name,
        quantity=req.quantity,
        total_price=round(ticket_type.price * req.quantity, 2),
        visit_date=req.visit_date,
        contact_name=req.contact_name,
        contact_phone=req.contact_phone,
        status="pending"
    )
    ticket_type.stock -= req.quantity
    db.add(order)
    db.commit()
    db.refresh(order)
    log.info(f"用户 {current_user.username} 创建订单: {order.order_no}")
    return ApiResponse(message="订单创建成功，请完成支付", data={"order_no": order.order_no, "id": order.id})


@router.post("/{order_id}/pay", response_model=ApiResponse)
def pay_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == current_user.id).first()
    if not order:
        return ApiResponse(code=404, message="订单不存在")
    if order.status != "pending":
        return ApiResponse(code=400, message="当前订单状态不支持支付")
    order.status = "paid"
    db.commit()
    log.info(f"用户 {current_user.username} 支付订单: {order.order_no}")
    return ApiResponse(message="支付成功", data={"order_no": order.order_no})


@router.get("/my", response_model=ApiResponse)
def my_orders(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    status: str = Query(""),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Order).filter(Order.user_id == current_user.id)
    if status:
        query = query.filter(Order.status == status)
    total = query.count()
    orders = query.order_by(Order.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return ApiResponse(data={
        "total": total,
        "list": [_order_dict(o) for o in orders]
    })


@router.get("/list", response_model=ApiResponse)
def list_orders(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    keyword: str = Query(""),
    status: str = Query(""),
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    query = db.query(Order)
    if keyword:
        query = query.filter(
            (Order.order_no.contains(keyword)) |
            (Order.scenic_name.contains(keyword)) |
            (Order.contact_name.contains(keyword))
        )
    if status:
        query = query.filter(Order.status == status)
    total = query.count()
    orders = query.order_by(Order.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return ApiResponse(data={
        "total": total,
        "list": [{
            **_order_dict(o),
            "username": o.user.username if o.user else ""
        } for o in orders]
    })


@router.put("/{order_id}/status", response_model=ApiResponse)
def update_order_status(
    order_id: int,
    new_status: str = Query(..., description="新状态"),
    admin=Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        return ApiResponse(code=404, message="订单不存在")
    valid_transitions = {
        "pending": ["paid", "cancelled"],
        "paid": ["used", "refunded"],
        "used": [],
        "cancelled": [],
        "refunded": []
    }
    if new_status not in valid_transitions.get(order.status, []):
        return ApiResponse(code=400, message=f"订单状态不允许从 {order.status} 变更为 {new_status}")
    if new_status == "refunded":
        ticket = db.query(TicketType).filter(TicketType.id == order.ticket_type_id).first()
        if ticket:
            ticket.stock += order.quantity
    order.status = new_status
    db.commit()
    log.info(f"管理员 {admin.username} 更新订单 {order.order_no} 状态为 {new_status}")
    return ApiResponse(message="状态更新成功")


@router.post("/{order_id}/cancel", response_model=ApiResponse)
def cancel_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == current_user.id).first()
    if not order:
        return ApiResponse(code=404, message="订单不存在")
    if order.status not in ("pending", "paid"):
        return ApiResponse(code=400, message="当前订单状态不支持取消")
    ticket = db.query(TicketType).filter(TicketType.id == order.ticket_type_id).first()
    if ticket:
        ticket.stock += order.quantity
    order.status = "cancelled"
    db.commit()
    log.info(f"用户 {current_user.username} 取消订单: {order.order_no}")
    return ApiResponse(message="订单已取消")


def _order_dict(o: Order) -> dict:
    return {
        "id": o.id,
        "order_no": o.order_no,
        "scenic_name": o.scenic_name,
        "ticket_name": o.ticket_name,
        "quantity": o.quantity,
        "total_price": o.total_price,
        "visit_date": o.visit_date,
        "contact_name": o.contact_name,
        "contact_phone": o.contact_phone,
        "status": o.status,
        "created_at": o.created_at.strftime("%Y-%m-%d %H:%M:%S") if o.created_at else ""
    }
