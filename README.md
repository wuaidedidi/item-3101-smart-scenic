# 🏔️ 智慧景区管理系统

> **一站式景区数字化运营平台** — 让景区管理更智慧，让游客体验更便捷

## 🛠 技术栈

- **Frontend**: React 18 + Vite 5 + TailwindCSS 3 + Zustand + Recharts
- **Backend**: Python FastAPI + SQLAlchemy ORM + Pydantic v2
- **Database**: SQLite（文件持久化）
- **Infra**: Nginx 反向代理

## 🚀 启动指南

### ⚡ Quick Start（本地开发）

1. 启动后端：
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
2. 启动前端：
```bash
cd frontend
npm ci
npm run dev -- --host 0.0.0.0 --port 3000
```
3. 访问前端 `http://localhost:3000`，后端接口文档 `http://localhost:8000/docs`

### 🐳 交付镜像启动

交付包中的 Dockerfile 位于本项目目录同级。启动时在上级目录执行：

```bash
docker build -t smart-scenic-area -f Dockerfile .
docker run --rm -p 3000:80 -p 8000:8000 smart-scenic-area
```

### 🔧 备选：Windows 一键部署

前置要求：Python 3.8+、Node.js 16+

双击 `start.bat`，脚本自动完成环境检测、依赖安装和服务启动。按任意键即可停止所有服务。

## 🔗 服务地址

| 服务 | 地址 |
|------|------|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Backend Swagger | http://localhost:8000/docs |

## 🧪 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | 123456 |
| 工作人员 | staff01 | 123456 |
| 游客 | visitor01 | 123456 |

## 🏗️ 系统架构

```mermaid
graph LR
    User([用户/管理员]) --> Nginx[Nginx :80]
    Nginx -->|静态资源| React[React SPA]
    Nginx -->|/api/| FastAPI[FastAPI :8000]
    FastAPI --> Auth[JWT 认证]
    FastAPI --> ORM[SQLAlchemy ORM]
    ORM --> SQLite[(SQLite DB)]
    FastAPI --> Seed[数据初始化]
    Seed --> SQLite
```

**核心模块职责：**

| 模块 | 职责 |
|------|------|
| Nginx | 静态资源托管、API 反向代理、Gzip 压缩 |
| React SPA | 游客端 + 管理后台，路由守卫权限控制 |
| FastAPI | RESTful API、JWT 认证、统一异常处理 |
| SQLAlchemy | ORM 数据访问层、关系映射、级联删除 |
| Seed | 启动时自动填充演示数据，拒绝空库交付 |

## 💾 数据库设计

```mermaid
erDiagram
    users ||--o{ orders : "下单"
    users ||--o{ reviews : "评价"
    scenics ||--o{ ticket_types : "票种"
    scenics ||--o{ reviews : "被评价"
    scenics ||--o{ facilities : "配套设施"
    ticket_types ||--o{ orders : "购买"

    users {
        int id PK
        string username UK
        string password_hash
        string role
        int status
    }
    scenics {
        int id PK
        string name
        string category
        text description
        float rating
        int status
    }
    ticket_types {
        int id PK
        int scenic_id FK
        string name
        float price
        int stock
    }
    orders {
        int id PK
        string order_no UK
        int user_id FK
        int ticket_type_id FK
        string status
    }
    reviews {
        int id PK
        int user_id FK
        int scenic_id FK
        int rating
        text content
    }
    announcements {
        int id PK
        string title
        text content
        string category
        boolean is_top
    }
    facilities {
        int id PK
        string name
        string type
        int scenic_id FK
    }
```

| 参数 | 值 |
|------|------|
| Type | SQLite |
| 持久化方式 | SQLite 文件 (`backend/data/scenic_area.db`) |
| ORM | SQLAlchemy 2.0 |

## 🎯 核心功能

### 关键实现路径

1. 数据建模与 Seed 填充 → 2. RESTful API 开发 → 3. JWT 认证与权限体系 → 4. 前端 SPA 交互实现 → 5. Nginx 反向代理交付

### 游客端

- **首页** — 热门景点推荐、最新公告、功能入口
- **景点浏览** — 分类筛选、搜索、评分排序
- **景点详情** — 景点介绍、配套设施、门票预订、评价查看
- **在线购票** — 选择票种、填写联系人、下单支付
- **我的订单** — 订单列表、状态筛选、支付/取消
- **景区公告** — 公告列表、分类浏览、详情查看
- **服务设施** — 设施分类浏览（停车场、餐饮、医疗等）
- **个人中心** — 个人信息修改、密码修改

### 管理后台

- **数据概览** — 核心指标卡片、订单趋势图、订单状态饼图、景点排行榜
- **景点管理** — CRUD、分类、排序、上下线
- **门票管理** — CRUD、关联景点、价格/库存管理
- **订单管理** — 搜索/筛选、状态流转（待支付→已支付→已使用/退款）
- **评价管理** — 显示/隐藏、删除（自动重算评分）
- **公告管理** — CRUD、分类、置顶、发布/草稿
- **设施管理** — CRUD、类型分类、关联景点
- **用户管理** — 搜索/筛选、角色/状态管理（仅超级管理员）

### 权限控制

| 角色 | 权限范围 |
|------|---------|
| admin | 全部功能，包括用户管理 |
| staff | 除用户管理外的后台功能 |
| visitor | 前台浏览、购票、评价 |

- 管理员不能修改自己的角色和状态
- 管理员账号不可被删除

## 📁 项目结构

```
├── start.bat                   # Windows 一键部署脚本
├── README.md                   # 项目说明文档
├── backend/                    # 后端服务
│   ├── requirements.txt        # Python 依赖
│   └── app/
│       ├── main.py             # FastAPI 入口 + 异常处理
│       ├── config.py           # 环境变量配置
│       ├── database.py         # 数据库引擎 + 会话管理
│       ├── models.py           # 7 张 ORM 模型表
│       ├── schemas.py          # Pydantic 请求/响应模型 + 校验
│       ├── auth.py             # JWT 令牌签发与验证
│       ├── logger.py           # 结构化日志配置
│       ├── seed.py             # 演示数据初始化
│       └── routers/            # 9 个 API 路由模块
└── frontend/                   # 前端服务
    ├── nginx.conf              # Nginx 反向代理 + 缓存配置
    ├── package.json
    ├── package-lock.json       # 锁定依赖版本 (npm ci)
    └── src/
        ├── App.jsx             # 路由配置 + 权限守卫
        ├── utils/request.js    # Axios 封装 + 错误去重
        ├── stores/userStore.js # Zustand 状态管理
        ├── components/         # 通用组件 (布局/ErrorBoundary)
        └── pages/              # 页面组件
            ├── admin/          # 8 个管理后台页面
            └── *.jsx           # 9 个游客端页面
```

## 🔧 专业工程实践

### 1. 日志系统

使用 Python `logging` 标准库，结构化输出到 `stdout`，包含时间戳、级别、模块名。

### 2. 错误处理

- **后端**: 全局异常处理器（ValidationError / 422 / 通用异常），统一 `{code, message, data}` 响应格式
- **前端**: ErrorBoundary 组件防白屏，Axios 拦截器统一处理业务错误与网络错误

### 3. 数据校验

- **后端**: Pydantic v2 `field_validator` 校验所有输入（用户名/密码/邮箱/手机号/价格/数量等）
- **前端**: 表单实时校验 + 提交前二次校验，空值/格式/边界全覆盖

### 4. 接口设计

RESTful 风格 API，统一响应体 `{code: 200, message: "success", data: ...}`，JWT Bearer Token 认证，基于角色的路由守卫

### 5. 生产级特性清单

| 维度 | 状态 | 说明 |
|------|------|------|
| 响应式布局 | ✅ | TailwindCSS 响应式断点适配 |
| 数据持久化 | ✅ | SQLite WAL 模式 |
| 模块化架构 | ✅ | 前后端独立模块，职责清晰 |
| 错误去重 | ✅ | 2 秒内相同错误只显示一次 |
| 数据一致性 | ✅ | 修改个人信息后全局 Store 同步更新 |
| 级联删除保护 | ✅ | 外键约束 + 友好错误提示 |
| Seed 数据填充 | ✅ | 启动自动初始化 6 景点/12 票种/15 订单/8 评价 |
| 国内镜像加速 | ✅ | pip 清华源 + npm 淘宝源 |
| Gzip 压缩 | ✅ | Nginx 启用 gzip 压缩静态资源 |

## ❓ 常见问题

**Q: 如何重置数据？**
A: 停止服务后删除 `backend/data/scenic_area.db`，再次启动后系统会重新初始化演示数据。

**Q: 端口被占用？**
A: 关闭占用 3000/8000 端口的程序，或调整本地启动命令里的端口。

**Q: Docker 构建失败？**
A: 检查网络连接，确保 Docker Desktop 正常运行。
