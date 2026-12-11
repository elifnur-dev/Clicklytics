from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app import cache
from app.cache import get_cache_client
from app.database import get_db
from app.link_schemas import LinkCreate, LinkOut
from app.models import Link, User
from app.security import get_current_user
from app.shortener import generate_code

router = APIRouter(prefix="/api/links", tags=["links"])


@router.post("", response_model=LinkOut, status_code=status.HTTP_201_CREATED)
def create_link(
    payload: LinkCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    short_code = generate_code(
        exists=lambda code: db.query(Link.id).filter(Link.short_code == code).first()
        is not None
    )
    link = Link(
        user_id=current_user.id,
        short_code=short_code,
        original_url=payload.url,
    )
    db.add(link)
    db.commit()
    db.refresh(link)
    return LinkOut.from_model(link)


@router.get("", response_model=list[LinkOut])
def list_links(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    links = (
        db.query(Link)
        .filter(Link.user_id == current_user.id)
        .order_by(Link.created_at.desc(), Link.id.desc())
        .all()
    )
    return [LinkOut.from_model(link) for link in links]


@router.delete("/{link_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_link(
    link_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    cache_client=Depends(get_cache_client),
):
    link = db.query(Link).filter(Link.id == link_id).first()
    if link is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Link not found",
        )
    if link.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this link",
        )

    short_code = link.short_code
    db.delete(link)
    db.commit()
    cache.delete_url(short_code, client=cache_client)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
