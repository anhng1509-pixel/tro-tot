from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..deps import get_current_user, get_optional_user, require_landlord
from ..models import Property, PropertyImage, Favorite, User
from ..schemas import PropertyOut, PropertyIn, StatusIn

router = APIRouter(prefix="/api/properties", tags=["properties"])


def _fav_ids(db: Session, user: User | None) -> set[int]:
    if not user:
        return set()
    rows = db.query(Favorite.property_id).filter(Favorite.user_id == user.id).all()
    return {r[0] for r in rows}


def _to_out(p: Property, fav_ids: set[int]) -> PropertyOut:
    out = PropertyOut.model_validate(p)
    out.is_favorite = p.id in fav_ids
    return out


@router.get("", response_model=list[PropertyOut])
def list_properties(
    db: Session = Depends(get_db),
    user: User | None = Depends(get_optional_user),
    q: Optional[str] = None,
    district: Optional[str] = None,
    room_type: Optional[str] = None,
    price_min: Optional[float] = None,   # in VND
    price_max: Optional[float] = None,
    size_min: Optional[int] = None,
    size_max: Optional[int] = None,
    status: Optional[str] = "available",
    sort: str = "newest",
):
    stmt = select(Property).options(
        selectinload(Property.images), selectinload(Property.owner)
    )
    if status:
        stmt = stmt.where(Property.status == status)
    if q:
        like = f"%{q.lower()}%"
        stmt = stmt.where(
            or_(
                Property.title.ilike(like),
                Property.address.ilike(like),
                Property.area.ilike(like),
                Property.room_type.ilike(like),
                Property.description.ilike(like),
            )
        )
    if district:
        stmt = stmt.where(Property.area == district)
    if room_type:
        stmt = stmt.where(Property.room_type == room_type)
    if price_min is not None:
        stmt = stmt.where(Property.price >= price_min)
    if price_max is not None:
        stmt = stmt.where(Property.price <= price_max)
    if size_min is not None:
        stmt = stmt.where(Property.size_m2 >= size_min)
    if size_max is not None:
        stmt = stmt.where(Property.size_m2 <= size_max)

    if sort == "priceAsc":
        stmt = stmt.order_by(Property.price.asc())
    elif sort == "priceDesc":
        stmt = stmt.order_by(Property.price.desc())
    elif sort == "sizeDesc":
        stmt = stmt.order_by(Property.size_m2.desc())
    else:
        stmt = stmt.order_by(Property.created_at.desc(), Property.id.desc())

    props = db.execute(stmt).scalars().all()
    fav_ids = _fav_ids(db, user)
    return [_to_out(p, fav_ids) for p in props]


@router.get("/mine", response_model=list[PropertyOut])
def my_properties(db: Session = Depends(get_db), user: User = Depends(require_landlord)):
    stmt = (
        select(Property)
        .where(Property.owner_id == user.id)
        .options(selectinload(Property.images), selectinload(Property.owner))
        .order_by(Property.created_at.desc(), Property.id.desc())
    )
    props = db.execute(stmt).scalars().all()
    return [_to_out(p, set()) for p in props]


@router.get("/{property_id}", response_model=PropertyOut)
def get_property(
    property_id: int,
    db: Session = Depends(get_db),
    user: User | None = Depends(get_optional_user),
):
    p = db.get(Property, property_id)
    if not p:
        raise HTTPException(404, "Không tìm thấy tin đăng")
    return _to_out(p, _fav_ids(db, user))


def _apply_images(db: Session, p: Property, urls: list[str]):
    for img in list(p.images):
        db.delete(img)
    p.images = []
    db.flush()
    for i, url in enumerate(urls):
        if url and url.strip():
            db.add(PropertyImage(property_id=p.id, image_url=url.strip(), position=i))


@router.post("", response_model=PropertyOut, status_code=201)
def create_property(
    payload: PropertyIn, db: Session = Depends(get_db), user: User = Depends(require_landlord)
):
    p = Property(
        owner_id=user.id,
        title=payload.title.strip(),
        description=payload.description,
        price=payload.price,
        address=payload.address.strip() or "Chưa cập nhật",
        area=payload.area.strip() or "Chưa cập nhật",
        size_m2=payload.size_m2,
        room_type=payload.room_type,
        amenities=payload.amenities,
        status=payload.status if payload.status in ("available", "rented") else "available",
    )
    db.add(p)
    db.flush()
    urls = payload.images or [f"https://picsum.photos/seed/trotot{p.id}/900/650"]
    _apply_images(db, p, urls)
    db.commit()
    db.refresh(p)
    return _to_out(p, set())


@router.put("/{property_id}", response_model=PropertyOut)
def update_property(
    property_id: int,
    payload: PropertyIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_landlord),
):
    p = db.get(Property, property_id)
    if not p:
        raise HTTPException(404, "Không tìm thấy tin đăng")
    if p.owner_id != user.id:
        raise HTTPException(403, "Bạn không có quyền sửa tin này")
    p.title = payload.title.strip()
    p.description = payload.description
    p.price = payload.price
    p.address = payload.address.strip() or p.address
    p.area = payload.area.strip() or p.area
    p.size_m2 = payload.size_m2
    p.room_type = payload.room_type
    p.amenities = payload.amenities
    p.status = payload.status if payload.status in ("available", "rented") else p.status
    if payload.images is not None:
        urls = payload.images or [f"https://picsum.photos/seed/trotot{p.id}/900/650"]
        _apply_images(db, p, urls)
    db.commit()
    db.refresh(p)
    return _to_out(p, set())


@router.patch("/{property_id}/status", response_model=PropertyOut)
def toggle_status(
    property_id: int,
    payload: StatusIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_landlord),
):
    p = db.get(Property, property_id)
    if not p or p.owner_id != user.id:
        raise HTTPException(404, "Không tìm thấy tin đăng")
    p.status = "rented" if payload.status == "rented" else "available"
    db.commit()
    db.refresh(p)
    return _to_out(p, set())


@router.delete("/{property_id}", status_code=204)
def delete_property(
    property_id: int, db: Session = Depends(get_db), user: User = Depends(require_landlord)
):
    p = db.get(Property, property_id)
    if not p or p.owner_id != user.id:
        raise HTTPException(404, "Không tìm thấy tin đăng")
    db.delete(p)
    db.commit()
