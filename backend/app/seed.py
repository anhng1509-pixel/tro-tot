"""Seed the database with demo data (users, listings, images, favorites, bookings).

Run from the backend/ folder:  python -m app.seed
Idempotent: does nothing if users already exist.
"""
from datetime import date, datetime, timedelta

from .database import SessionLocal, engine, Base
from .models import User, Property, PropertyImage, Booking, Favorite
from .security import hash_password

DEMO_PASSWORD = "123456"

USERS = [
    dict(key="T1", username="Minh An", email="an@demo.vn", phone="0905 123 456", role="tenant"),
    dict(key="L1", username="Cô Hạnh", email="hanh@demo.vn", phone="0912 888 222", role="landlord"),
    dict(key="L2", username="Anh Dũng", email="dung@demo.vn", phone="0987 555 111", role="landlord"),
]

LISTINGS = [
    dict(owner="L1", title="Phòng trọ cao cấp full nội thất, gần chợ Bến Thành", price=4500000,
         area="Quận 1, TP.HCM", address="42 Lê Thị Riêng, Quận 1, TP.HCM", size_m2=25,
         room_type="Phòng trọ", status="available",
         description="Phòng mới sơn sửa, cửa sổ thoáng, có ban công nhỏ đón nắng.\nGiờ giấc tự do, an ninh tốt, gần chợ và trạm xe buýt.\nGiá đã bao gồm phí quản lý, điện nước tính theo nhà nước.",
         amenities=["Máy lạnh", "Wifi tốc độ cao", "Nội thất đầy đủ", "Ban công", "WC khép kín", "Giờ giấc tự do"]),
    dict(owner="L2", title="Căn hộ mini ban công thoáng, view thành phố", price=6200000,
         area="Bình Thạnh, TP.HCM", address="88 Điện Biên Phủ, Bình Thạnh, TP.HCM", size_m2=35,
         room_type="Chung cư mini", status="available",
         description="Căn hộ mini tách bếp riêng, ban công rộng nhìn ra thành phố.\nToà nhà có thang máy, hầm để xe và bảo vệ 24/7.",
         amenities=["Máy lạnh", "Wifi tốc độ cao", "Thang máy", "Bảo vệ 24/7", "Bếp riêng", "Chỗ để xe"]),
    dict(owner="L1", title="Studio hiện đại, bảo vệ 24/7 khu Phú Mỹ Hưng", price=8500000,
         area="Quận 7, TP.HCM", address="12 Nguyễn Lương Bằng, Quận 7, TP.HCM", size_m2=40,
         room_type="Studio", status="available",
         description="Studio thiết kế hiện đại, đầy đủ nội thất cao cấp.\nKhu Phú Mỹ Hưng yên tĩnh, an ninh, nhiều tiện ích xung quanh.",
         amenities=["Máy lạnh", "Wifi tốc độ cao", "Nội thất đầy đủ", "Bảo vệ 24/7", "Máy giặt", "Thang máy"]),
    dict(owner="L2", title="Nhà nguyên căn 2 tầng, hẻm xe hơi Thủ Đức", price=12000000,
         area="Thủ Đức, TP.HCM", address="30 Đường số 8, Thủ Đức, TP.HCM", size_m2=80,
         room_type="Nhà nguyên căn", status="available",
         description="Nhà nguyên căn 2 tầng, 3 phòng ngủ, sân để xe rộng.\nHẻm xe hơi, khu dân cư hiện hữu, gần chợ và trường học.",
         amenities=["Chỗ để xe", "Bếp riêng", "WC khép kín", "Máy giặt", "Gác lửng"]),
    dict(owner="L1", title="Phòng ở ghép sinh viên, gần ĐH Quốc gia", price=1800000,
         area="Cầu Giấy, Hà Nội", address="145 Xuân Thủy, Cầu Giấy, Hà Nội", size_m2=18,
         room_type="Ở ghép", status="available",
         description="Phòng ở ghép 2 người, sạch sẽ, gần trường đại học.\nCó bếp chung, máy giặt chung, wifi miễn phí.",
         amenities=["Wifi tốc độ cao", "Máy giặt", "Bếp riêng", "Giờ giấc tự do"]),
    dict(owner="L2", title="Căn hộ dịch vụ sang trọng trung tâm Đống Đa", price=9000000,
         area="Đống Đa, Hà Nội", address="56 Thái Hà, Đống Đa, Hà Nội", size_m2=45,
         room_type="Căn hộ dịch vụ", status="available",
         description="Căn hộ dịch vụ đầy đủ tiện nghi, dọn phòng hàng tuần.\nVị trí trung tâm, đi lại thuận tiện, có lễ tân.",
         amenities=["Máy lạnh", "Wifi tốc độ cao", "Nội thất đầy đủ", "Bảo vệ 24/7", "Thang máy", "Máy giặt"]),
    dict(owner="L1", title="Chung cư mini mới xây, thang máy, an ninh", price=5500000,
         area="Hai Bà Trưng, Hà Nội", address="21 Bạch Mai, Hai Bà Trưng, Hà Nội", size_m2=30,
         room_type="Chung cư mini", status="available",
         description="Toà nhà mới xây, phòng sạch đẹp, thang máy hiện đại.\nCó chỗ để xe, an ninh camera 24/7.",
         amenities=["Máy lạnh", "Wifi tốc độ cao", "Thang máy", "Chỗ để xe", "WC khép kín"]),
    dict(owner="L2", title="Phòng trọ giá rẻ, giờ giấc tự do Gò Vấp", price=2800000,
         area="Gò Vấp, TP.HCM", address="99 Quang Trung, Gò Vấp, TP.HCM", size_m2=20,
         room_type="Phòng trọ", status="rented",
         description="Phòng trọ giá tốt, phù hợp người đi làm.\nGiờ giấc tự do, gần chợ Gò Vấp.",
         amenities=["Wifi tốc độ cao", "Chỗ để xe", "Giờ giấc tự do"]),
]


def run():
    Base.metadata.create_all(bind=engine)  # safety net if migrations not run
    db = SessionLocal()
    try:
        if db.query(User).count() > 0:
            print("Seed skipped: users already exist.")
            return

        idmap = {}
        for u in USERS:
            user = User(
                username=u["username"], email=u["email"], phone=u["phone"],
                password_hash=hash_password(DEMO_PASSWORD), role=u["role"],
            )
            db.add(user)
            db.flush()
            idmap[u["key"]] = user.id

        now = datetime.utcnow()
        prop_ids = []
        for i, l in enumerate(LISTINGS):
            p = Property(
                owner_id=idmap[l["owner"]], title=l["title"], description=l["description"],
                price=l["price"], address=l["address"], area=l["area"], size_m2=l["size_m2"],
                room_type=l["room_type"], amenities=l["amenities"], status=l["status"],
                created_at=now - timedelta(days=i),
            )
            db.add(p)
            db.flush()
            prop_ids.append(p.id)
            for j, suffix in enumerate("abc"):
                db.add(PropertyImage(
                    property_id=p.id,
                    image_url=f"https://picsum.photos/seed/trotot{i+1}{suffix}/900/650",
                    position=j,
                ))

        # favorite: tenant T1 saves listing #3
        db.add(Favorite(user_id=idmap["T1"], property_id=prop_ids[2]))

        # bookings
        db.add(Booking(tenant_id=idmap["T1"], property_id=prop_ids[0], view_date=date(2026, 7, 12),
                       note="Mình muốn xem vào buổi chiều nếu được ạ.", status="pending"))
        db.add(Booking(tenant_id=idmap["T1"], property_id=prop_ids[2], view_date=date(2026, 6, 28),
                       note="", status="approved"))

        db.commit()
        print(f"Seed complete: {len(USERS)} users, {len(LISTINGS)} listings.")
        print("Demo logins (password: 123456):")
        print("  Tenant   -> an@demo.vn")
        print("  Landlord -> hanh@demo.vn")
    finally:
        db.close()


if __name__ == "__main__":
    run()
