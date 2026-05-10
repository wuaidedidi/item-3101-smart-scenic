from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import ValidationError
from app.database import init_db, SessionLocal
from app.seed import seed_data
from app.logger import log
from app.routers import (
    auth_router,
    user_router,
    scenic_router,
    ticket_router,
    order_router,
    review_router,
    announcement_router,
    facility_router,
    stats_router,
)

app = FastAPI(title="智慧景区管理系统", version="1.0.0", docs_url="/docs", redoc_url="/redoc")
FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(user_router.router)
app.include_router(scenic_router.router)
app.include_router(ticket_router.router)
app.include_router(order_router.router)
app.include_router(review_router.router)
app.include_router(announcement_router.router)
app.include_router(facility_router.router)
app.include_router(stats_router.router)


@app.exception_handler(ValidationError)
async def validation_exception_handler(request: Request, exc: ValidationError):
    errors = exc.errors()
    msg = errors[0].get("msg", "参数验证失败") if errors else "参数验证失败"
    if msg.startswith("Value error, "):
        msg = msg[len("Value error, "):]
    return JSONResponse(status_code=200, content={"code": 400, "message": msg, "data": None})


@app.exception_handler(422)
async def unprocessable_entity_handler(request: Request, exc):
    return JSONResponse(status_code=200, content={"code": 400, "message": "请求参数格式错误", "data": None})


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    log.error(f"未捕获异常: {type(exc).__name__}: {str(exc)}")
    return JSONResponse(status_code=200, content={"code": 500, "message": "服务器内部错误，请稍后重试", "data": None})


@app.on_event("startup")
def startup():
    log.info("智慧景区管理系统启动中...")
    init_db()
    db = SessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()
    log.info("智慧景区管理系统启动完成")


@app.get("/api/health")
def health():
    return {"code": 200, "message": "ok", "data": None}


if FRONTEND_DIST.exists():
    assets_dir = FRONTEND_DIST / "assets"
    images_dir = FRONTEND_DIST / "images"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")
    if images_dir.exists():
        app.mount("/images", StaticFiles(directory=images_dir), name="images")


@app.get("/{full_path:path}", include_in_schema=False)
def serve_frontend(full_path: str):
    if full_path.startswith("api/"):
        return JSONResponse(status_code=404, content={"code": 404, "message": "接口不存在", "data": None})
    if FRONTEND_DIST.exists():
        target = FRONTEND_DIST / full_path
        if target.is_file():
            return FileResponse(target)
        index_file = FRONTEND_DIST / "index.html"
        if index_file.exists():
            return FileResponse(index_file)
    return JSONResponse(status_code=404, content={"code": 404, "message": "页面不存在", "data": None})
