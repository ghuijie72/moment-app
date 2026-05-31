from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.deps import get_current_user, get_optional_user
from app.db.session import get_db
from app.models import User
from app.schemas import PostOut, UserProfile, UserPublic
from app.services import user_service as svc

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me/profile", response_model=UserProfile)
def my_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> UserProfile:
    _, post_count, like_received_count = svc.get_user_profile(db, current_user.id)
    return UserProfile(
        id=current_user.id,
        username=current_user.username,
        email=current_user.email,
        avatar_url=current_user.avatar_url,
        created_at=current_user.created_at,
        post_count=post_count,
        like_received_count=like_received_count,
    )


@router.get("/{user_id}/profile", response_model=UserProfile)
def user_profile(user_id: int, db: Session = Depends(get_db)) -> UserProfile:
    try:
        user, post_count, like_received_count = svc.get_user_profile(db, user_id)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return UserProfile(
        id=user.id,
        username=user.username,
        email=user.email,
        avatar_url=user.avatar_url,
        created_at=user.created_at,
        post_count=post_count,
        like_received_count=like_received_count,
    )


@router.get("/{user_id}/posts", response_model=list[PostOut])
def user_posts(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
) -> list[dict]:
    return svc.list_user_posts(db, user_id, current_user.id if current_user else None)
