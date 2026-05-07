from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.schemas import ApiResponse, UserUpdate, PasswordChange, AdminUserUpdate
from app.auth import get_current_user, get_admin_user, get_super_admin, hash_password, verify_password
from app.logger import log

router = APIRouter(prefix="/api/users", tags=["用户管理"])


@router.put("/profile", response_model=ApiResponse)
def update_profile(req: UserUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if req.nickname is not None:
        current_user.nickname = req.nickname
    if req.email is not None:
        current_user.email = req.email
    if req.phone is not None:
        current_user.phone = req.phone
    if req.avatar is not None:
        current_user.avatar = req.avatar
    db.commit()
    db.refresh(current_user)
    log.info(f"用户更新个人信息: {current_user.username}")
    return ApiResponse(data={
        "id": current_user.id,
        "username": current_user.username,
        "nickname": current_user.nickname,
        "email": current_user.email,
        "phone": current_user.phone,
        "avatar": current_user.avatar,
        "role": current_user.role,
        "status": current_user.status
    })


@router.put("/password", response_model=ApiResponse)
def change_password(req: PasswordChange, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not verify_password(req.old_password, current_user.password_hash):
        return ApiResponse(code=400, message="原密码不正确")
    current_user.password_hash = hash_password(req.new_password)
    db.commit()
    log.info(f"用户修改密码: {current_user.username}")
    return ApiResponse(message="密码修改成功")


@router.get("/list", response_model=ApiResponse)
def list_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    keyword: str = Query("", description="搜索关键字"),
    role: str = Query("", description="角色筛选"),
    admin: User = Depends(get_super_admin),
    db: Session = Depends(get_db)
):
    query = db.query(User)
    if keyword:
        query = query.filter(
            (User.username.contains(keyword)) |
            (User.nickname.contains(keyword)) |
            (User.phone.contains(keyword))
        )
    if role:
        query = query.filter(User.role == role)
    total = query.count()
    users = query.order_by(User.created_at.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return ApiResponse(data={
        "total": total,
        "list": [{
            "id": u.id,
            "username": u.username,
            "nickname": u.nickname,
            "email": u.email,
            "phone": u.phone,
            "role": u.role,
            "status": u.status,
            "created_at": u.created_at.strftime("%Y-%m-%d %H:%M:%S") if u.created_at else ""
        } for u in users]
    })


@router.put("/{user_id}", response_model=ApiResponse)
def admin_update_user(
    user_id: int,
    req: AdminUserUpdate,
    admin: User = Depends(get_super_admin),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return ApiResponse(code=404, message="用户不存在")
    if user.id == admin.id:
        if req.role is not None and req.role != admin.role:
            return ApiResponse(code=400, message="不能修改自己的角色")
        if req.status is not None and req.status != 1:
            return ApiResponse(code=400, message="不能禁用自己的账号")
    if req.role is not None:
        user.role = req.role
    if req.status is not None:
        user.status = req.status
    if req.nickname is not None:
        user.nickname = req.nickname
    if req.email is not None:
        user.email = req.email
    if req.phone is not None:
        user.phone = req.phone
    db.commit()
    db.refresh(user)
    log.info(f"管理员 {admin.username} 更新用户 {user.username} 信息")
    return ApiResponse(message="更新成功")


@router.delete("/{user_id}", response_model=ApiResponse)
def delete_user(
    user_id: int,
    admin: User = Depends(get_super_admin),
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return ApiResponse(code=404, message="用户不存在")
    if user.id == admin.id:
        return ApiResponse(code=400, message="不能删除自己的账号")
    if user.role == "admin":
        return ApiResponse(code=400, message="不能删除管理员账号")
    order_count = len(user.orders)
    review_count = len(user.reviews)
    if order_count > 0 or review_count > 0:
        return ApiResponse(code=400, message=f"该用户有 {order_count} 个订单和 {review_count} 条评价，无法直接删除")
    db.delete(user)
    db.commit()
    log.info(f"管理员 {admin.username} 删除用户 {user.username}")
    return ApiResponse(message="删除成功")
