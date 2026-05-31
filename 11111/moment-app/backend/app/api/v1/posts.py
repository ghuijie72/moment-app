from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.core.deps import get_current_user, get_optional_user
from app.db.session import get_db
from app.models import Post, User
from app.schemas import CommentCreate, CommentOut, LikeToggleOut, PostCreate, PostOut
from app.services import user_service as svc

router = APIRouter(prefix="/posts", tags=["posts"])


@router.get("", response_model=list[PostOut])
def get_posts(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
) -> list[dict]:
    uid = current_user.id if current_user else None
    return svc.list_posts(db, uid, skip, limit)


@router.post("", response_model=PostOut, status_code=status.HTTP_201_CREATED)
def create_post(
    data: PostCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict:
    post = svc.create_post(db, current_user.id, data)
    post_full = (
        db.query(Post)
        .options(joinedload(Post.user), joinedload(Post.likes), joinedload(Post.comments))
        .filter(Post.id == post.id)
        .one()
    )
    return svc._serialize_post(post_full, current_user.id)


@router.post("/{post_id}/like", response_model=LikeToggleOut)
def toggle_like(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> LikeToggleOut:
    try:
        liked, like_count = svc.toggle_like(db, post_id, current_user.id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return LikeToggleOut(liked=liked, like_count=like_count)


@router.get("/{post_id}/comments", response_model=list[CommentOut])
def get_comments(post_id: int, db: Session = Depends(get_db)) -> list:
    return svc.list_comments(db, post_id)


@router.post("/{post_id}/comments", response_model=CommentOut, status_code=status.HTTP_201_CREATED)
def add_comment(
    post_id: int,
    data: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return svc.create_comment(db, post_id, current_user.id, data.content)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
