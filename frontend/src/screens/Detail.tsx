import { useState } from "react";
import { C } from "../lib/theme";
import type { Property, User } from "../lib/types";
import { fmtFull, fmtMoney, initial } from "../lib/format";
import { statusBadge } from "../lib/ui";

interface Props {
  property: Property;
  user: User;
  onBack: () => void;
  onFav: () => void;
  onBook: () => void;
  onManage: () => void;
}

export default function Detail({ property: cur, user, onBack, onFav, onBook, onManage }: Props) {
  const [gallery, setGallery] = useState(0);
  const badge = statusBadge(cur.status);
  const isTenant = user.role === "tenant";
  const isLandlord = user.role === "landlord";
  const own = isLandlord && cur.owner_id === user.id;
  const images = cur.images.length ? cur.images.map((i) => i.image_url) : [""];
  const gi = Math.min(gallery, images.length - 1);
  const owner = cur.owner;

  return (
    <div className="scr" style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 24px 70px" }}>
      <button onClick={onBack} style={{ background: "none", border: "none", color: C.muted2, font: `600 14px ${C.sans}`, cursor: "pointer", padding: "6px 0", marginBottom: 16, display: "flex", alignItems: "center", gap: 6 }}>← Quay lại danh sách</button>

      <div style={{ display: "grid", gridTemplateColumns: "2.1fr 1fr", gap: 10, marginBottom: 26 }}>
        <div style={{ aspectRatio: "16/10", borderRadius: 16, overflow: "hidden", background: C.imgBg }}>
          <img src={images[gi]} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
        <div style={{ display: "grid", gridTemplateRows: "1fr 1fr", gap: 10 }}>
          {images.slice(1, 3).map((url, idx) => {
            const i = idx + 1;
            return (
              <div key={i} onClick={() => setGallery(i)} style={{ borderRadius: 16, overflow: "hidden", background: C.imgBg, cursor: "pointer", outline: i === gi ? `2.5px solid ${C.primary}` : "none", outlineOffset: -2.5 }}>
                <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 36, alignItems: "start" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: C.chipText, background: C.chipBg, padding: "4px 11px", borderRadius: 999 }}>{cur.room_type}</span>
            <span style={badge.style}>{badge.label}</span>
          </div>
          <h1 style={{ fontWeight: 700, fontSize: 27, lineHeight: 1.25, letterSpacing: "-.01em", margin: "0 0 12px" }}>{cur.title}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: C.muted2, fontSize: 14.5, marginBottom: 22 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s-7-6.3-7-11a7 7 0 0 1 14 0c0 4.7-7 11-7 11Z" /><circle cx="12" cy="10" r="2.4" /></svg>
            {cur.address}
          </div>

          <div style={{ display: "flex", gap: 26, padding: "18px 0", borderTop: `1px solid ${C.borderSoft}`, borderBottom: `1px solid ${C.borderSoft}`, marginBottom: 24 }}>
            <div><div style={{ fontSize: 12.5, color: C.muted, marginBottom: 3 }}>Diện tích</div><div style={{ fontWeight: 700, fontSize: 17 }}>{cur.size_m2} m²</div></div>
            <div style={{ width: 1, background: C.borderSoft }} />
            <div><div style={{ fontSize: 12.5, color: C.muted, marginBottom: 3 }}>Loại hình</div><div style={{ fontWeight: 700, fontSize: 17 }}>{cur.room_type}</div></div>
            <div style={{ width: 1, background: C.borderSoft }} />
            <div><div style={{ fontSize: 12.5, color: C.muted, marginBottom: 3 }}>Khu vực</div><div style={{ fontWeight: 700, fontSize: 17 }}>{cur.area}</div></div>
          </div>

          <h2 style={{ fontWeight: 700, fontSize: 18, margin: "0 0 10px" }}>Mô tả</h2>
          <p style={{ color: "#4a443c", fontSize: 15, lineHeight: 1.7, margin: "0 0 28px", whiteSpace: "pre-line" }}>{cur.description}</p>

          {cur.amenities.length > 0 && (
            <>
              <h2 style={{ fontWeight: 700, fontSize: 18, margin: "0 0 14px" }}>Tiện ích</h2>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "11px 18px", marginBottom: 30 }}>
                {cur.amenities.map((a) => (
                  <div key={a} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14.5, color: "#3f3a32" }}>
                    <span style={{ width: 24, height: 24, borderRadius: 7, background: C.chipBg, color: C.chipText, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flex: "none" }}>✓</span>{a}
                  </div>
                ))}
              </div>
            </>
          )}

          <h2 style={{ fontWeight: 700, fontSize: 18, margin: "0 0 14px" }}>Vị trí</h2>
          <div style={{ position: "relative", aspectRatio: "2/1", borderRadius: 16, overflow: "hidden", border: `1px solid ${C.borderSoft}`, background: "#eef2ee", backgroundImage: "linear-gradient(#e0e7e1 1px,transparent 1px),linear-gradient(90deg,#e0e7e1 1px,transparent 1px)", backgroundSize: "38px 38px" }}>
            <div style={{ position: "absolute", top: "38%", left: "12%", width: "70%", height: 14, background: "#dfe6df", borderRadius: 8 }} />
            <div style={{ position: "absolute", top: "64%", left: "30%", width: "52%", height: 12, background: "#dfe6df", borderRadius: 8 }} />
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-100%)", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: 22, height: 22, borderRadius: "50% 50% 50% 0", transform: "rotate(-45deg)", background: C.primary, boxShadow: "0 4px 10px rgba(15,118,110,.4)" }} />
            </div>
            <div style={{ position: "absolute", left: 14, bottom: 14, background: "rgba(255,255,255,.92)", borderRadius: 9, padding: "8px 12px", fontSize: 13, fontWeight: 600, color: "#3f3a32", display: "flex", alignItems: "center", gap: 7 }}>📍 {cur.area}</div>
          </div>
        </div>

        <div style={{ position: "sticky", top: 86 }}>
          <div style={{ background: "#fff", border: `1px solid ${C.borderSoft}`, borderRadius: 18, padding: 22, boxShadow: "0 6px 24px rgba(41,37,31,.06)" }}>
            <div style={{ fontSize: 13, color: C.muted, marginBottom: 2 }}>Giá thuê</div>
            <div style={{ fontWeight: 800, fontSize: 28, color: C.primary, marginBottom: 18 }}>{fmtFull(cur.price)}</div>

            {isTenant && cur.status === "available" && (
              <button className="btn-primary" onClick={onBook} style={{ width: "100%", border: "none", borderRadius: 12, padding: 14, font: `700 15px ${C.sans}`, background: C.primary, color: "#fff", cursor: "pointer", marginBottom: 10 }}>Đặt lịch xem nhà</button>
            )}
            {own && (
              <button className="btn-primary" onClick={onManage} style={{ width: "100%", border: "none", borderRadius: 12, padding: 14, font: `700 15px ${C.sans}`, background: C.primary, color: "#fff", cursor: "pointer", marginBottom: 10 }}>Chỉnh sửa tin đăng</button>
            )}
            {cur.status !== "available" && !own && isTenant && (
              <div style={{ width: "100%", borderRadius: 12, padding: 13, fontWeight: 600, fontSize: 14, background: "#efece6", color: C.muted, textAlign: "center", marginBottom: 10 }}>Tin này đã được cho thuê</div>
            )}
            {isTenant && (
              <button onClick={onFav} style={{ width: "100%", border: `1px solid ${C.border}`, borderRadius: 12, padding: 13, font: `600 14px ${C.sans}`, background: "#fff", color: C.text, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <span style={{ color: cur.is_favorite ? C.fav : C.muted }}>{cur.is_favorite ? "♥" : "♡"}</span> {cur.is_favorite ? "Đã lưu" : "Lưu tin"}
              </button>
            )}

            <div style={{ height: 1, background: C.borderSoft, margin: "20px 0" }} />
            <div style={{ fontSize: 13, color: C.muted, marginBottom: 12 }}>Chủ nhà</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ width: 44, height: 44, borderRadius: "50%", background: C.avatarBg, color: C.chipText, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 17 }}>{initial(owner?.username)}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{owner?.username || "—"}</div>
                <div style={{ fontSize: 13.5, color: C.muted }}>{owner?.phone || "—"}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
