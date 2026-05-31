from fastapi import APIRouter

from app.api.v1 import auth, posts, users

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(posts.router)
api_router.include_router(users.router)
