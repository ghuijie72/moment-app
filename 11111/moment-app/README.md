# 今日碎碎念 · Moment App

面向朋友之间分享日常生活的轻量级社交平台（MVP 第一版）。

## 项目结构

```
moment-app/
├── docker-compose.yml      # PostgreSQL 数据库
├── backend/                # FastAPI 后端
│   ├── app/
│   │   ├── main.py         # 应用入口
│   │   ├── core/           # 配置、JWT、依赖注入
│   │   ├── db/             # SQLAlchemy 引擎与会话
│   │   ├── models/         # ORM 模型（users/posts/comments/likes）
│   │   ├── schemas/        # Pydantic 请求/响应模型
│   │   ├── services/       # 业务逻辑层
│   │   └── api/v1/         # REST API 路由
│   ├── alembic/            # 数据库迁移
│   └── requirements.txt
└── frontend/               # React + Vite 前端
    └── src/
        ├── pages/          # 登录、注册、首页、个人主页
        ├── components/     # 可复用 UI 组件
        ├── contexts/       # Auth 上下文
        └── api/            # API 客户端
```

## 快速启动

### 1. 启动 PostgreSQL

```bash
cd moment-app
docker compose up -d
```

### 2. 启动后端

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # 如尚未创建
alembic upgrade head     # 可选，main.py 也会 auto create
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API 文档：http://localhost:8000/docs

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
```

访问：http://localhost:5173

## MVP 功能

- [x] 用户注册 / 登录 / 退出（JWT）
- [x] 发布动态
- [x] 动态列表
- [x] 点赞 / 取消点赞
- [x] 评论
- [x] 个人主页（统计 + 我的动态）

## API 概览

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/v1/auth/register | 注册 |
| POST | /api/v1/auth/login | 登录（form: username, password） |
| GET | /api/v1/auth/me | 当前用户 |
| GET | /api/v1/posts | 动态列表 |
| POST | /api/v1/posts | 发布动态 |
| POST | /api/v1/posts/{id}/like | 点赞切换 |
| GET/POST | /api/v1/posts/{id}/comments | 评论 |
| GET | /api/v1/users/me/profile | 个人统计 |

## 技术栈

- 前端：React 18 + Vite + TypeScript + TailwindCSS v4 + React Router
- 后端：FastAPI + SQLAlchemy 2 + Alembic + python-jose JWT
- 数据库：PostgreSQL 16

## UI 主色

- Primary: `#7EA6E0`
- Background: `#F7F9FC`
- Surface: `#FFFFFF`
- 圆角: 16px
