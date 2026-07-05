import { useState, type CSSProperties } from "react";
import { C, ROOM_TYPES, ALL_AMENITIES } from "../lib/theme";
import { input, label } from "../lib/ui";
import type { Property } from "../lib/types";

export interface EditorPayload {
  title: string;
  description: string;
  price: number;      // VND
  area: string;
  address: string;
  size_m2: number;
  room_type: string;
  status: "available" | "rented";
  amenities: string[];
  images: string[];
}

interface Props {
  editing: Property | null;             // null => create new
  onCancel: () => void;
  onSave: (payload: EditorPayload) => Promise<void>;
}

export default function LandlordEditor({ editing, onCancel, onSave }: Props) {
  const [title, setTitle] = useState(editing?.title || "");
  const [description, setDescription] = useState(editing?.description || "");
  const [priceTri, setPriceTri] = useState(editing ? String(editing.price / 1e6).replace(".", ",") : "");
  const [sizeM2, setSizeM2] = useState(editing ? String(editing.size_m2) : "");
  const [roomType, setRoomType] = useState(editing?.room_type || "Phòng trọ");
  const [area, setArea] = useState(editing?.area || "");
  const [address, setAddress] = useState(editing?.address || "");
  const [status, setStatus] = useState<"available" | "rented">(editing?.status || "available");
  const [amenities, setAmenities] = useState<string[]>(editing ? [...editing.amenities] : []);
  const [images, setImages] = useState<string[]>(editing ? editing.images.map((i) => i.image_url) : []);
  const [newImage, setNewImage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function toggleAmenity(a: string) {
    setAmenities((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
  }
  function addImage() {
    const v = newImage.trim();
    if (!v) return;
    setImages((prev) => [...prev, v]);
    setNewImage("");
  }

  async function save() {
    const price = parseFloat(priceTri.replace(",", "."));
    if (!title.trim()) { setError("Vui lòng nhập tiêu đề tin."); return; }
    if (isNaN(price) || price <= 0) { setError("Vui lòng nhập giá hợp lệ (triệu/tháng)."); return; }
    setError("");
    setBusy(true);
    try {
      await onSave({
        title: title.trim(), description, price: Math.round(price * 1e6),
        area: area.trim(), address: address.trim(), size_m2: parseInt(sizeM2) || 0,
        room_type: roomType, status, amenities, images,
      });
    } catch (e: any) {
      setError(e.message || "Có lỗi xảy ra.");
      setBusy(false);
    }
  }

  const statusBtn = (on: boolean, kind: "avail" | "rent"): CSSProperties => ({
    cursor: "pointer", padding: "11px 18px", borderRadius: 11, font: `600 14px ${C.sans}`,
    background: on ? (kind === "avail" ? C.chipBg : "#efece6") : "#fff",
    border: `1.5px solid ${on ? (kind === "avail" ? C.primary : C.muted) : C.border}`,
    color: on ? (kind === "avail" ? C.chipText : C.label) : C.muted2,
  });
  const chip = (on: boolean): CSSProperties => ({
    cursor: "pointer", padding: "8px 13px", borderRadius: 999, font: `500 13px ${C.sans}`,
    background: on ? C.chipBg : "#fff", border: `1px solid ${on ? C.primary : C.border}`,
    color: on ? C.chipText : C.muted2,
  });

  return (
    <div className="scr" style={{ maxWidth: 720, margin: "0 auto", padding: "24px 24px 70px" }}>
      <button onClick={onCancel} style={{ background: "none", border: "none", color: C.muted2, font: `600 14px ${C.sans}`, cursor: "pointer", padding: "6px 0", marginBottom: 12 }}>← Huỷ</button>
      <h1 style={{ fontFamily: C.serif, fontWeight: 500, fontSize: 32, margin: "0 0 24px" }}>{editing ? "Chỉnh sửa tin đăng" : "Đăng tin mới"}</h1>

      <div style={{ background: "#fff", border: `1px solid ${C.borderSoft}`, borderRadius: 18, padding: 26, display: "flex", flexDirection: "column", gap: 18 }}>
        <div>
          <label style={label}>Tiêu đề tin *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="VD: Phòng trọ full nội thất gần trung tâm" style={input} />
        </div>
        <div>
          <label style={label}>Mô tả</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Mô tả chi tiết về phòng, nội thất, khu vực xung quanh…" style={{ ...input, resize: "vertical" }} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div>
            <label style={label}>Giá (triệu/tháng) *</label>
            <input value={priceTri} onChange={(e) => setPriceTri(e.target.value)} inputMode="decimal" placeholder="VD: 4.5" style={input} />
          </div>
          <div>
            <label style={label}>Diện tích (m²)</label>
            <input value={sizeM2} onChange={(e) => setSizeM2(e.target.value)} inputMode="numeric" placeholder="VD: 28" style={input} />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div>
            <label style={label}>Loại hình</label>
            <select value={roomType} onChange={(e) => setRoomType(e.target.value)} style={{ ...input, cursor: "pointer" }}>
              {ROOM_TYPES.map((rt) => <option key={rt} value={rt}>{rt}</option>)}
            </select>
          </div>
          <div>
            <label style={label}>Khu vực</label>
            <input value={area} onChange={(e) => setArea(e.target.value)} placeholder="VD: Quận 1, TP.HCM" style={input} />
          </div>
        </div>
        <div>
          <label style={label}>Địa chỉ chi tiết</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="VD: 12 Nguyễn Huệ, Quận 1, TP.HCM" style={input} />
        </div>
        <div>
          <label style={{ ...label, marginBottom: 9 }}>Trạng thái</label>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setStatus("available")} style={statusBtn(status === "available", "avail")}>Còn trống</button>
            <button onClick={() => setStatus("rented")} style={statusBtn(status === "rented", "rent")}>Đã cho thuê</button>
          </div>
        </div>
        <div>
          <label style={{ ...label, marginBottom: 9 }}>Tiện ích</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
            {ALL_AMENITIES.map((a) => (
              <button key={a} onClick={() => toggleAmenity(a)} style={chip(amenities.includes(a))}>{a}</button>
            ))}
          </div>
        </div>
        <div>
          <label style={{ ...label, marginBottom: 9 }}>Hình ảnh (URL)</label>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            <input value={newImage} onChange={(e) => setNewImage(e.target.value)} placeholder="Dán link ảnh…" style={{ ...input, flex: 1, padding: "11px 13px", fontSize: 14 }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addImage(); } }} />
            <button onClick={addImage} style={{ border: `1px solid ${C.primary}`, background: C.chipBg, color: C.chipText, borderRadius: 10, padding: "0 16px", font: `600 14px ${C.sans}`, cursor: "pointer" }}>Thêm</button>
          </div>
          {images.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {images.map((url, i) => (
                <div key={i} style={{ position: "relative", width: 96, height: 72, borderRadius: 10, overflow: "hidden", background: C.imgBg }}>
                  <img src={url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  <button onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))} style={{ position: "absolute", top: 4, right: 4, width: 22, height: 22, borderRadius: "50%", border: "none", background: "rgba(0,0,0,.6)", color: "#fff", fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>×</button>
                </div>
              ))}
            </div>
          )}
        </div>
        {error && <div style={{ background: C.dangerBg, color: C.danger, borderRadius: 10, padding: "10px 13px", fontSize: 13.5 }}>{error}</div>}
        <div style={{ display: "flex", gap: 12, paddingTop: 6 }}>
          <button className="btn-primary" disabled={busy} onClick={save} style={{ flex: 1, border: "none", borderRadius: 12, padding: 14, font: `700 15px ${C.sans}`, background: C.primary, color: "#fff", cursor: "pointer", opacity: busy ? 0.7 : 1 }}>{busy ? "Đang lưu…" : editing ? "Lưu thay đổi" : "Đăng tin"}</button>
          <button onClick={onCancel} style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: "14px 22px", font: `600 15px ${C.sans}`, background: "#fff", color: C.text, cursor: "pointer" }}>Huỷ</button>
        </div>
      </div>
    </div>
  );
}
