import { C } from "../lib/theme";
import { ROOM_TYPES } from "../lib/theme";
import { input, label } from "../lib/ui";
import type { Property, Filters } from "../lib/types";
import PropertyCard from "../components/PropertyCard";
import EmptyState from "../components/EmptyState";

interface Props {
  results: Property[];
  loading: boolean;
  filters: Filters;
  districts: string[];
  perRow: number;
  setFilter: (patch: Partial<Filters>) => void;
  clearFilters: () => void;
  onOpen: (id: number) => void;
  onFav: (p: Property, e: React.MouseEvent) => void;
}

export default function Search(p: Props) {
  const f = p.filters;
  const gridStyle: React.CSSProperties = { display: "grid", gridTemplateColumns: `repeat(${p.perRow}, minmax(0,1fr))`, gap: 22 };
  const selStyle: React.CSSProperties = { width: "100%", padding: "11px 12px", border: `1px solid ${C.border}`, borderRadius: 10, background: "#fff", font: `400 14px ${C.sans}`, color: C.text, cursor: "pointer" };
  const smallInput: React.CSSProperties = { ...input, padding: "10px 11px", fontSize: 14 };

  return (
    <div className="scr" style={{ maxWidth: 1180, margin: "0 auto", padding: "34px 24px 70px" }}>
      <h1 style={{ fontFamily: C.serif, fontWeight: 500, fontSize: 34, letterSpacing: "-.01em", margin: "0 0 6px" }}>Tìm chỗ ở phù hợp với bạn</h1>
      <p style={{ color: C.muted, margin: "0 0 22px", fontSize: 15 }}>{p.loading ? "Đang tải…" : `${p.results.length} tin đang còn trống`}</p>

      <div style={{ display: "flex", gap: 12, marginBottom: 26, flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: 260, position: "relative" }}>
          <span style={{ position: "absolute", left: 15, top: "50%", transform: "translateY(-50%)", color: "#a89f92" }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.5" y2="16.5" /></svg>
          </span>
          <input value={f.q} onChange={(e) => p.setFilter({ q: e.target.value })} placeholder="Tìm theo tên tin, địa chỉ, khu vực…" style={{ ...input, padding: "13px 14px 13px 42px" }} />
        </div>
        <select value={f.sort} onChange={(e) => p.setFilter({ sort: e.target.value })} style={{ padding: "13px 16px", border: `1px solid ${C.border}`, borderRadius: 12, background: "#fff", font: `500 14px ${C.sans}`, color: C.text, cursor: "pointer" }}>
          <option value="newest">Mới nhất</option>
          <option value="priceAsc">Giá thấp → cao</option>
          <option value="priceDesc">Giá cao → thấp</option>
          <option value="sizeDesc">Diện tích lớn nhất</option>
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "270px 1fr", gap: 30, alignItems: "start" }}>
        <aside style={{ background: "#fff", border: `1px solid ${C.borderSoft}`, borderRadius: 18, padding: 22, position: "sticky", top: 86 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <span style={{ fontWeight: 700, fontSize: 16 }}>Bộ lọc</span>
            <button onClick={p.clearFilters} style={{ background: "none", border: "none", color: C.primary, font: `600 13px ${C.sans}`, cursor: "pointer", padding: 0 }}>Xoá lọc</button>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={label}>Khu vực</label>
            <select value={f.district} onChange={(e) => p.setFilter({ district: e.target.value })} style={selStyle}>
              <option value="">Tất cả khu vực</option>
              {p.districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={label}>Loại hình</label>
            <select value={f.roomType} onChange={(e) => p.setFilter({ roomType: e.target.value })} style={selStyle}>
              <option value="">Tất cả loại hình</option>
              {ROOM_TYPES.map((rt) => <option key={rt} value={rt}>{rt}</option>)}
            </select>
          </div>
          <div style={{ marginBottom: 16 }}>
            <label style={label}>Khoảng giá (triệu/tháng)</label>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input value={f.priceMin} onChange={(e) => p.setFilter({ priceMin: e.target.value })} inputMode="decimal" placeholder="Từ" style={smallInput} />
              <span style={{ color: "#c9bfae" }}>–</span>
              <input value={f.priceMax} onChange={(e) => p.setFilter({ priceMax: e.target.value })} inputMode="decimal" placeholder="Đến" style={smallInput} />
            </div>
          </div>
          <div>
            <label style={label}>Diện tích (m²)</label>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input value={f.sizeMin} onChange={(e) => p.setFilter({ sizeMin: e.target.value })} inputMode="numeric" placeholder="Từ" style={smallInput} />
              <span style={{ color: "#c9bfae" }}>–</span>
              <input value={f.sizeMax} onChange={(e) => p.setFilter({ sizeMax: e.target.value })} inputMode="numeric" placeholder="Đến" style={smallInput} />
            </div>
          </div>
        </aside>

        <div>
          {p.results.length > 0 ? (
            <div style={gridStyle}>
              {p.results.map((prop) => (
                <PropertyCard key={prop.id} p={prop} onOpen={() => p.onOpen(prop.id)} onFav={(e) => p.onFav(prop, e)} />
              ))}
            </div>
          ) : !p.loading ? (
            <EmptyState icon="🔍" title="Không tìm thấy tin phù hợp" subtitle="Thử nới rộng khoảng giá hoặc xoá bớt bộ lọc." />
          ) : null}
        </div>
      </div>
    </div>
  );
}
