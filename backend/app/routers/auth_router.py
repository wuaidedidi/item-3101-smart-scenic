from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.schemas import ApiResponse, LoginRequest, RegisterRequest
from app.auth import hash_password, verify_password, create_access_token, get_current_user
from app.logger import log

router = APIRouter(prefix="/api/auth", tags=["认证"])


@router.post("/login", response_model=ApiResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == req.username).first()
    if not user:
        return ApiResponse(code=400, message="用户名或密码错误")
    if not verify_password(req.password, user.password_hash):
        return ApiResponse(code=400, message="用户名或密码错误")
    if user.status != 1:
        return ApiResponse(code=403, message="账号已被禁用，请联系管理员")
    token = create_access_token({"user_id": user.id, "role": user.role})
    log.info(f"用户登录成功: {user.username} (角色: {user.role})")
    return ApiResponse(data={
        "token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "nickname": user.nickname or user.username,
            "email": user.email,
            "phone": user.phone,
            "avatar": user.avatar,
            "role": user.role,
            "status": user.status
        }
    })


@router.post("/register", response_model=ApiResponse)
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.username == req.username).first()
    if existing:
        return ApiResponse(code=400, message="用户名已存在")
    user = User(
        username=req.username,
        password_hash=hash_password(req.password),
        nickname=req.nickname or req.username,
        email=req.email or "",
        phone=req.phone or "",
        role="visitor"
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({"user_id": user.id, "role": user.role})
    log.info(f"新用户注册: {user.username}")
    return ApiResponse(data={
        "token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "nickname": user.nickname,
            "email": user.email,
            "phone": user.phone,
            "avatar": user.avatar,
            "role": user.role,
            "status": user.status
        }
    })


@router.get("/me", response_model=ApiResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return ApiResponse(data={
        "id": current_user.id,
        "username": current_user.username,
        "nickname": current_user.nickname or current_user.username,
        "email": current_user.email,
        "phone": current_user.phone,
        "avatar": current_user.avatar,
        "role": current_user.role,
        "status": current_user.status
    })
