from __future__ import annotations

from typing import Optional

from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.core.security import get_password_hash, verify_password
from app.models import Comment, Like, Post, User
from app.schemas import PostCreate, UserRegister


def get_user_by_username(db: Session, username: str) -> Optional[User]:
    return db.query(User).filter(User.username == username).first()


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    return db.query(User).filter(User.email == email).first()


def create_user(db: Session, data: UserRegister) -> User:
    user = User(
        username=data.username,
        email=data.email,
        password_hash=get_password_hash(data.password),
        avatar_url=None,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, username: str, password: str) -> Optional[User]:
    user = get_user_by_username(db, username)
    if not user or not verify_password(password, user.password_hash):
        return None
    return user


def get_user_profile(db: Session, user_id: int) -> tuple[User, int, int]:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise ValueError("User not found")

    post_count = db.query(func.count(Post.id)).filter(Post.user_id == user_id).scalar() or 0
    like_received_count = (
        db.query(func.count(Like.id))
        .join(Post, Like.post_id == Post.id)
        .filter(Post.user_id == user_id)
        .scalar()
        or 0
    )
    return user, post_count, like_received_count


def create_post(db: Session, user_id: int, data: PostCreate) -> Post:
    post = Post(user_id=user_id, content=data.content)
    db.add(post)
    db.commit()
    db.refresh(post)
    return post


def _serialize_post(post: Post, current_user_id: Optional[int]) -> dict:
    like_count = len(post.likes)
    comment_count = len(post.comments)
    is_liked = False
    if current_user_id is not None:
        is_liked = any(like.user_id == current_user_id for like in post.likes)
    return {
        "id": post.id,
        "content": post.content,
        "created_at": post.created_at,
        "user": post.user,
        "like_count": like_count,
        "comment_count": comment_count,
        "is_liked": is_liked,
    }


def list_posts(db: Session, current_user_id: Optional[int], skip: int = 0, limit: int = 50) -> list[dict]:
    posts = (
        db.query(Post)
        .options(joinedload(Post.user), joinedload(Post.likes), joinedload(Post.comments))
        .order_by(Post.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [_serialize_post(post, current_user_id) for post in posts]


def list_user_posts(db: Session, user_id: int, current_user_id: Optional[int]) -> list[dict]:
    posts = (
        db.query(Post)
        .options(joinedload(Post.user), joinedload(Post.likes), joinedload(Post.comments))
        .filter(Post.user_id == user_id)
        .order_by(Post.created_at.desc())
        .all()
    )
    return [_serialize_post(post, current_user_id) for post in posts]


def toggle_like(db: Session, post_id: int, user_id: int) -> tuple[bool, int]:
    post = db.query(Post).options(joinedload(Post.likes)).filter(Post.id == post_id).first()
    if not post:
        raise ValueError("Post not found")

    existing = db.query(Like).filter(Like.post_id == post_id, Like.user_id == user_id).first()
    if existing:
        db.delete(existing)
        db.commit()
        liked = False
    else:
        db.add(Like(post_id=post_id, user_id=user_id))
        db.commit()
        liked = True

    like_count = db.query(func.count(Like.id)).filter(Like.post_id == post_id).scalar() or 0
    return liked, like_count


def create_comment(db: Session, post_id: int, user_id: int, content: str) -> Comment:
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise ValueError("Post not found")

    comment = Comment(post_id=post_id, user_id=user_id, content=content)
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return db.query(Comment).options(joinedload(Comment.user)).filter(Comment.id == comment.id).one()


def list_comments(db: Session, post_id: int) -> list[Comment]:
    return (
        db.query(Comment)
        .options(joinedload(Comment.user))
        .filter(Comment.post_id == post_id)
        .order_by(Comment.created_at.asc())
        .all()
    )
