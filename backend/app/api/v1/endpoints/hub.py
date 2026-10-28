from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.models.models import Post, Comment, User, PostCategory, UserRole
from app.schemas.schemas import PostCreate, PostOut, CommentCreate, CommentOut
from app.api.deps import get_current_user

router = APIRouter(prefix="/hub", tags=["Farmer Hub"])

@router.get("/posts", response_model=List[PostOut])
def get_posts(
    category: Optional[PostCategory] = Query(None, description="Filter posts by category"),
    search: Optional[str] = Query(None, description="Search post title or content"),
    db: Session = Depends(get_db)
):
    query = db.query(Post).filter(Post.is_reported == False)
    if category:
        query = query.filter(Post.category == category)
    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(Post.title.ilike(search_term) | Post.content.ilike(search_term))
    
    posts = query.order_by(Post.created_at.desc()).all()
    # Format author_name for schemas
    results = []
    for p in posts:
        post_dict = {
            "id": p.id,
            "title": p.title,
            "category": p.category,
            "content": p.content,
            "image_url": p.image_url,
            "author_id": p.author_id,
            "author_name": p.author.name if p.author else "AgriVanta Farmer",
            "is_reported": p.is_reported,
            "created_at": p.created_at,
            "updated_at": p.updated_at,
            "comments": [
                {
                    "id": c.id,
                    "post_id": c.post_id,
                    "author_id": c.author_id,
                    "author_name": c.author.name if c.author else "Farmer",
                    "content": c.content,
                    "created_at": c.created_at
                }
                for c in p.comments
            ]
        }
        results.append(post_dict)
    return results

@router.post("/posts", response_model=PostOut, status_code=status.HTTP_201_CREATED)
def create_post(
    post_in: PostCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_post = Post(
        title=post_in.title.strip(),
        category=post_in.category,
        content=post_in.content.strip(),
        image_url=post_in.image_url,
        author_id=current_user.id
    )
    db.add(new_post)
    db.commit()
    db.refresh(new_post)

    return {
        "id": new_post.id,
        "title": new_post.title,
        "category": new_post.category,
        "content": new_post.content,
        "image_url": new_post.image_url,
        "author_id": new_post.author_id,
        "author_name": current_user.name,
        "is_reported": False,
        "created_at": new_post.created_at,
        "updated_at": new_post.updated_at,
        "comments": []
    }

@router.delete("/posts/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # Ownership or Admin check
    if post.author_id != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are only authorized to delete your own posts."
        )
    
    db.delete(post)
    db.commit()
    return None

@router.post("/posts/{post_id}/report")
def report_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    post.is_reported = True
    db.commit()
    return {"message": "Post submitted for community moderation review.", "post_id": post_id}

@router.post("/posts/{post_id}/comments", response_model=CommentOut, status_code=status.HTTP_201_CREATED)
def add_comment(
    post_id: int,
    comment_in: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    new_comment = Comment(
        post_id=post.id,
        author_id=current_user.id,
        content=comment_in.content.strip()
    )
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)

    return {
        "id": new_comment.id,
        "post_id": new_comment.post_id,
        "author_id": new_comment.author_id,
        "author_name": current_user.name,
        "content": new_comment.content,
        "created_at": new_comment.created_at
    }
