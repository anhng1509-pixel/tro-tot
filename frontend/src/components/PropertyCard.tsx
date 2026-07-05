import { C } from "../lib/theme";
import type { Property } from "../lib/types";
import { fmtMoney } from "../lib/format";
import { statusBadge } from "../lib/ui";

interface Props {
  p: Property;
  onOpen: () => void;
  onFav: (e: React.MouseEvent) => void;
}

export default function PropertyCard({ p, onOpen, onFav }: Props) {
  const badge = statusBadge(p.status);
  const fav = p.is_favorite;
  const img = p.images[0]?.image_url || "";
  return (
    <div className="card-hover" onClick={onOpen} style={{ background: "#fff", border: `1px solid ${C.borderSoft}`, borderRadius: 16, overflow: "hidden", cursor: "pointer" }}>
      <div style={{ position: "relative", aspectRatio: "4/3", background: C.imgBg }}>
        <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        <button onClick={onFav} style={{ position: "absolute", top: 11, right: 11, width: 34, height: 34, borderRadius: "50%", border: "none", background: "rgba(255,255,255,.92)", cursor: "pointer", fontSize: 17, lineHeight: 1, display: "flex", alignItems: "center", justifyContent: "center", color: fav ? C.fav : C.muted }}>{fav ? "♥" : "♡"}</button>
        <span style={{ position: "absolute", top: 11, left: 11, ...badge.style }}>{badge.label}</span>
      </div>
      <div style={{ padding: "14px 15px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 8 }}>
          <span style={{ fontSize: 11.5, fontWeight: 600, color: C.chipText, background: C.chipBg, padding: "3px 9px", borderRadius: 999 }}>{p.room_type}</span>
          <span style={{ fontSize: 12.5, color: C.muted }}>{p.size_m2} m²</span>
        </div>
        <div style={{ fontWeight: 600, fontSize: 15.5, lineHeight: 1.35, marginBottom: 7, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", minHeight: 42 }}>{p.title}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, color: C.muted, fontSize: 13, marginBottom: 11 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flex: "none" }}><path d="M12 21s-7-6.3-7-11a7 7 0 0 1 14 0c0 4.7-7 11-7 11Z" /><circle cx="12" cy="10" r="2.4" /></svg>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.area}</span>
        </div>
        <div style={{ fontWeight: 800, fontSize: 17, color: C.primary }}>{fmtMoney(p.price)}/tháng</div>
      </div>
    </div>
  );
}
