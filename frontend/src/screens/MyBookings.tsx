import { C } from "../lib/theme";
import type { Booking } from "../lib/types";
import { fmtDate } from "../lib/format";
import { bookingBadge } from "../lib/ui";
import EmptyState from "../components/EmptyState";

interface Props {
  bookings: Booking[];
  onOpen: (id: number) => void;
  onGoSearch: () => void;
}

export default function MyBookings({ bookings, onOpen, onGoSearch }: Props) {
  return (
    <div className="scr" style={{ maxWidth: 860, margin: "0 auto", padding: "34px 24px 70px" }}>
      <h1 style={{ fontFamily: C.serif, fontWeight: 500, fontSize: 34, margin: "0 0 6px" }}>Lịch xem của tôi</h1>
      <p style={{ color: C.muted, margin: "0 0 26px" }}>{bookings.length} lịch xem</p>
      {bookings.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {bookings.map((b) => {
            const badge = bookingBadge(b.status);
            const prop = b.property;
            const img = prop?.images?.[0]?.image_url || "";
            return (
              <div key={b.id} style={{ background: "#fff", border: `1px solid ${C.borderSoft}`, borderRadius: 16, padding: 14, display: "flex", gap: 16, alignItems: "center" }}>
                <div onClick={() => prop && onOpen(prop.id)} style={{ width: 110, height: 82, borderRadius: 12, overflow: "hidden", background: C.imgBg, flex: "none", cursor: "pointer" }}>
                  <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div onClick={() => prop && onOpen(prop.id)} style={{ fontWeight: 600, fontSize: 15.5, marginBottom: 4, cursor: "pointer" }}>{prop?.title || "(đã xoá)"}</div>
                  <div style={{ color: C.muted, fontSize: 13, marginBottom: 8 }}>{prop?.area || ""}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13.5, color: "#4a443c" }}><span style={{ color: C.muted }}>Ngày xem:</span><strong>{fmtDate(b.view_date)}</strong></div>
                </div>
                <span style={badge.style}>{badge.label}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon="📅" title="Chưa có lịch xem nào" subtitle="Đặt lịch xem trên một tin đăng để chủ nhà duyệt." actionLabel="Khám phá tin đăng" onAction={onGoSearch} />
      )}
    </div>
  );
}
