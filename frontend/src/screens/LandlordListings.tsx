import { C } from "../lib/theme";
import type { Property } from "../lib/types";
import { fmtMoney } from "../lib/format";
import { statusBadge } from "../lib/ui";
import EmptyState from "../components/EmptyState";

interface Props {
  listings: Property[];
  onNew: () => void;
  onOpen: (id: number) => void;
  onEdit: (p: Property) => void;
  onToggle: (p: Property) => void;
  onDelete: (p: Property) => void;
}

export default function LandlordListings(p: Props) {
  const outlineBtn: React.CSSProperties = { border: `1px solid ${C.border}`, background: "#fff", borderRadius: 9, padding: "8px 13px", font: `600 13px ${C.sans}`, color: C.text, cursor: "pointer", whiteSpace: "nowrap" };
  return (
    <div className="scr" style={{ maxWidth: 1000, margin: "0 auto", padding: "34px 24px 70px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
        <h1 style={{ fontFamily: C.serif, fontWeight: 500, fontSize: 34, margin: 0 }}>Tin đăng của tôi</h1>
        <button className="btn-primary" onClick={p.onNew} style={{ border: "none", borderRadius: 11, padding: "12px 18px", font: `600 14px ${C.sans}`, background: C.primary, color: "#fff", cursor: "pointer" }}>+ Đăng tin mới</button>
      </div>
      <p style={{ color: C.muted, margin: "0 0 26px" }}>{p.listings.length} tin đang đăng</p>
      {p.listings.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {p.listings.map((l) => {
            const badge = statusBadge(l.status);
            const img = l.images[0]?.image_url || "";
            return (
              <div key={l.id} style={{ background: "#fff", border: `1px solid ${C.borderSoft}`, borderRadius: 16, padding: 14, display: "flex", gap: 16, alignItems: "center" }}>
                <div onClick={() => p.onOpen(l.id)} style={{ width: 120, height: 88, borderRadius: 12, overflow: "hidden", background: C.imgBg, flex: "none", cursor: "pointer" }}>
                  <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                    <span style={badge.style}>{badge.label}</span>
                    <span style={{ fontSize: 12, color: C.muted }}>{l.room_type} · {l.size_m2} m²</span>
                  </div>
                  <div onClick={() => p.onOpen(l.id)} style={{ fontWeight: 600, fontSize: 15.5, marginBottom: 3, cursor: "pointer" }}>{l.title}</div>
                  <div style={{ color: C.muted, fontSize: 13, marginBottom: 6 }}>{l.area}</div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: C.primary }}>{fmtMoney(l.price)}/tháng</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: "none" }}>
                  <button onClick={() => p.onToggle(l)} style={outlineBtn}>{l.status === "available" ? "Đánh dấu đã thuê" : "Mở lại cho thuê"}</button>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => p.onEdit(l)} style={{ ...outlineBtn, flex: 1 }}>Sửa</button>
                    <button onClick={() => p.onDelete(l)} style={{ border: `1px solid #f0d8d1`, background: "#fff", borderRadius: 9, padding: "8px 12px", font: `600 13px ${C.sans}`, color: C.danger, cursor: "pointer" }}>Xoá</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState icon="🏠" title="Bạn chưa có tin đăng nào" subtitle="Đăng tin đầu tiên để bắt đầu nhận yêu cầu xem nhà." actionLabel="+ Đăng tin mới" onAction={p.onNew} />
      )}
    </div>
  );
}
