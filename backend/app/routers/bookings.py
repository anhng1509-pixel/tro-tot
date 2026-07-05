from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..database import get_db
from ..deps import get_current_user, require_tenant, require_landlord
from ..models import Booking, Property, User
from ..schemas import BookingIn, BookingOut, BookingStatusIn

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


@router.post("", response_model=BookingOut, status_code=201)
def create_booking(payload: BookingIn, db: Session = Depends(get_db), user: User = Depends(require_tenant)):
    prop = db.get(Property, payload.property_id)
    if not prop:
        raise HTTPException(404, "Không tìm thấy tin đăng")
    if prop.status != "available":
        raise HTTPException(400, "Tin này đã được cho thuê")
    b = Booking(
        tenant_id=user.id,
        property_id=payload.property_id,
        view_date=payload.view_date,
        note=payload.note.strip(),
        status="pending",
    )
    db.add(b)
    db.commit()
    db.refresh(b)
    return _load(db, b.id)


@router.get("/mine", response_model=list[BookingOut])
def my_bookings(db: Session = Depends(get_db), user: User = Depends(require_tenant)):
    stmt = (
        select(Booking)
        .where(Booking.tenant_id == user.id)
        .options(
            selectinload(Booking.property).selectinload(Property.images),
            selectinload(Booking.tenant),
        )
        .order_by(Booking.created_at.desc())
    )
    return list(db.execute(stmt).scalars().all())


@router.get("/received", response_model=list[BookingOut])
def received_bookings(db: Session = Depends(get_db), user: User = Depends(require_landlord)):
    stmt = (
        select(Booking)
        .join(Property, Property.id == Booking.property_id)
        .where(Property.owner_id == user.id)
        .options(
            selectinload(Booking.property).selectinload(Property.images),
            selectinload(Booking.tenant),
        )
        .order_by(Booking.created_at.desc())
    )
    return list(db.execute(stmt).scalars().all())


@router.patch("/{booking_id}", response_model=BookingOut)
def set_status(
    booking_id: int,
    payload: BookingStatusIn,
    db: Session = Depends(get_db),
    user: User = Depends(require_landlord),
):
    b = db.get(Booking, booking_id)
    if not b:
        raise HTTPException(404, "Không tìm thấy yêu cầu")
    prop = db.get(Property, b.property_id)
    if not prop or prop.owner_id != user.id:
        raise HTTPException(403, "Bạn không có quyền với yêu cầu này")
    if payload.status not in ("approved", "rejected"):
        raise HTTPException(400, "Trạng thái không hợp lệ")
    b.status = payload.status
    db.commit()
    return _load(db, booking_id)


def _load(db: Session, booking_id: int) -> Booking:
    stmt = (
        select(Booking)
        .where(Booking.id == booking_id)
        .options(
            selectinload(Booking.property).selectinload(Property.images),
            selectinload(Booking.tenant),
        )
    )
    return db.execute(stmt).scalars().one()
