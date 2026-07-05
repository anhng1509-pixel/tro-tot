from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..deps import get_current_user
from ..models import Favorite, Property, User
from ..schemas import PropertyOut

router = APIRouter(prefix="/api/favorites", tags=["favorites"])


@router.get("", response_model=list[PropertyOut])
def list_favorites(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    stmt = (
        select(Property)
        .join(Favorite, Favorite.property_id == Property.id)
        .where(Favorite.user_id == user.id)
        .options(selectinload(Property.images), selectinload(Property.owner))
        .order_by(Favorite.created_at.desc())
    )
    props = db.execute(stmt).scalars().all()
    out = []
    for p in props:
        po = PropertyOut.model_validate(p)
        po.is_favorite = True
        out.append(po)
    return out


@router.post("/{property_id}", status_code=201)
def add_favorite(property_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    if not db.get(Property, property_id):
        raise HTTPException(404, "Không tìm thấy tin đăng")
    exists = (
        db.query(Favorite)
        .filter(Favorite.user_id == user.id, Favorite.property_id == property_id)
        .first()
    )
    if not exists:
        db.add(Favorite(user_id=user.id, property_id=property_id))
        db.commit()
    return {"ok": True, "is_favorite": True}


@router.delete("/{property_id}")
def remove_favorite(property_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    fav = (
        db.query(Favorite)
        .filter(Favorite.user_id == user.id, Favorite.property_id == property_id)
        .first()
    )
    if fav:
        db.delete(fav)
        db.commit()
    return {"ok": True, "is_favorite": False}
