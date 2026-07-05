import { C } from "../lib/theme";
import type { Booking } from "../lib/types";
import { fmtDate } from "../lib/format";
import { bookingBadge } from "../lib/ui";
import EmptyState from "../components/EmptyState";

interface Props {
  bookings: Booking[];
  onOpen: (id: number) => void;
  onApprove: (b: Booking) => void;
  onReject: (b: Booking) => void;
}

export default function LandlordBookings(p: Props) {
  return (
    <div className="scr" style={{ maxWidth: 900, margin: "0 auto", padding: "34px 24px 70px" }}>
      <h1 style={{ fontFamily: C.serif, fontWeight: 500, fontSize: 34, margin: "0 0 6px" }}>Yêu cầu xem nhà</h1>
      <p style={{ color: C.muted, margin: "0 0 26px" }}>{p.bookings.length} yêu cầu</p>
      {p.bookings.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {p.bookings.map((b) => {
            const badge = bookingBadge(b.status);
            const prop = b.property;
            const img = prop?.images?.[0]?.image_url || "";
            return (
              <div key={b.id} style={{ background: "#fff", border: `1px solid ${C.borderSoft}`, borderRadius: 16, padding: 16, display: "flex", gap: 16 }}>
                <div onClick={() => prop && p.onOpen(prop.id)} style={{ width: 96, height: 96, borderRadius: 12, overflow: "hidden", background: C.imgBg, flex: "none", cursor: "pointer" }}>
                  <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 6 }}>
                    <div onClick={() => prop && p.onOpen(prop.id)} style={{ fontWeight: 600, fontSize: 15.5, cursor: "pointer" }}>{prop?.title || "(đã xoá)"}</div>
                    <span style={badge.style}>{badge.label}</span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 18px", fontSize: 13.5, color: "#4a443c", marginBottom: 10 }}>
                    <span><span style={{ color: C.muted }}>Người thuê:</span> <strong>{b.tenant?.username || "—"}</strong></span>
                    <span><span style={{ color: C.muted }}>SĐT:</span> {b.tenant?.phone || "—"}</span>
                    <span><span style={{ color: C.muted }}>Ngày xem:</span> <strong>{fmtDate(b.view_date)}</strong></span>
                  </div>
                  {b.note && b.note.trim() && (
                    <div style={{ background: C.bg, borderRadius: 10, padding: "9px 12px", fontSize: 13.5, color: "#4a443c", marginBottom: 12 }}>“{b.note}”</div>
                  )}
                  {b.status === "pending" && (
                    <div style={{ display: "flex", gap: 10 }}>
                      <button className="btn-primary" onClick={() => p.onApprove(b)} style={{ border: "none", borderRadius: 10, padding: "9px 18px", font: `600 14px ${C.sans}`, background: C.primary, color: "#fff", cursor: "pointer" }}>Duyệt</button>
                      <button onClick={() => p.onReject(b)} style={{ border: `1px solid #f0d8d1`, borderRadius: 10, padding: "9px 18px", font: `600 14px ${C.sans}`, background: "#fff", color: C.danger, cursor: "pointer" }}>Từ chối</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon="📨" title="Chưa có yêu cầu xem nào" subtitle="Khi người thuê đặt lịch xem tin của bạn, yêu cầu sẽ xuất hiện ở đây." />
      )}
    </div>
  );
}
