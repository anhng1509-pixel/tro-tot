import { C } from "../lib/theme";
import type { Property } from "../lib/types";
import PropertyCard from "../components/PropertyCard";
import EmptyState from "../components/EmptyState";

interface Props {
  favs: Property[];
  perRow: number;
  onOpen: (id: number) => void;
  onFav: (p: Property, e: React.MouseEvent) => void;
  onGoSearch: () => void;
}

export default function Favorites({ favs, perRow, onOpen, onFav, onGoSearch }: Props) {
  const gridStyle: React.CSSProperties = { display: "grid", gridTemplateColumns: `repeat(${perRow}, minmax(0,1fr))`, gap: 22 };
  return (
    <div className="scr" style={{ maxWidth: 1180, margin: "0 auto", padding: "34px 24px 70px" }}>
      <h1 style={{ fontFamily: C.serif, fontWeight: 500, fontSize: 34, margin: "0 0 6px" }}>Tin đã lưu</h1>
      <p style={{ color: C.muted, margin: "0 0 26px" }}>{favs.length} tin đã lưu</p>
      {favs.length > 0 ? (
        <div style={gridStyle}>
          {favs.map((p) => <PropertyCard key={p.id} p={p} onOpen={() => onOpen(p.id)} onFav={(e) => onFav(p, e)} />)}
        </div>
      ) : (
        <EmptyState icon="🤍" title="Chưa có tin nào được lưu" subtitle="Nhấn hình trái tim trên tin đăng để lưu lại xem sau." actionLabel="Khám phá tin đăng" onAction={onGoSearch} />
      )}
    </div>
  );
}
