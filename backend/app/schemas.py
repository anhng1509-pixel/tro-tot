from datetime import datetime, date
from typing import Optional

from pydantic import BaseModel, EmailStr, ConfigDict, Field


# ---------- Auth ----------
class RegisterIn(BaseModel):
    name: str
    email: EmailStr
    phone: str = "—"
    password: str = Field(min_length=4)
    role: str = "tenant"  # 'tenant' | 'landlord'


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    username: str
    email: EmailStr
    phone: str
    role: str


class TokenOut(BaseModel):
    token: str
    user: UserOut


# ---------- Property ----------
class ImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    image_url: str


class OwnerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    username: str
    phone: str


class PropertyOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    owner_id: int
    title: str
    description: str
    price: float
    address: str
    area: str
    size_m2: int
    room_type: str
    amenities: list[str]
    status: str
    created_at: datetime
    images: list[ImageOut] = []
    owner: Optional[OwnerOut] = None
    is_favorite: bool = False


class PropertyIn(BaseModel):
    title: str
    description: str = ""
    price: float                 # VND per month
    address: str = ""
    area: str = ""
    size_m2: int = 0
    room_type: str = "Phòng trọ"
    amenities: list[str] = []
    status: str = "available"
    images: list[str] = []       # list of image URLs


class StatusIn(BaseModel):
    status: str  # 'available' | 'rented'


# ---------- Booking ----------
class BookingIn(BaseModel):
    property_id: int
    view_date: Optional[date] = None
    note: str = ""


class BookingStatusIn(BaseModel):
    status: str  # 'approved' | 'rejected'


class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    tenant_id: int
    property_id: int
    view_date: Optional[date]
    note: str
    status: str
    created_at: datetime
    property: Optional[PropertyOut] = None
    tenant: Optional[UserOut] = None
