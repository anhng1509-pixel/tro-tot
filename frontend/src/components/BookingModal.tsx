import { useState } from "react";
import { C } from "../lib/theme";
import { input, label } from "../lib/ui";
import type { Property } from "../lib/types";

interface Props {
  property: Property;
  onClose: () => void;
  onSubmit: (date: string, note: string) => void;
}

function tomorrowIso() {
  return new Date(Date.now() + 86400000).toISOString().slice(0, 10);
}

export default function BookingModal({ property, onClose, onSubmit }: Props) {
  const [date, setDate] = useState(tomorrowIso());
  const [note, setNote] = useState("");

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 80, background: "rgba(31,28,24,.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, animation: "fadeIn .18s ease" }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 20, padding: 28, width: "100%", maxWidth: 440, animation: "popIn .22s ease" }}>
        <div style={{ fontWeight: 700, fontSize: 20, marginBottom: 4 }}>Đặt lịch xem nhà</div>
        <div style={{ color: C.muted, fontSize: 14, marginBottom: 22 }}>{property.title}</div>
        <div style={{ marginBottom: 16 }}>
          <label style={label}>Ngày muốn xem</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={input} />
        </div>
        <div style={{ marginBottom: 22 }}>
          <label style={label}>Lời nhắn cho chủ nhà (tuỳ chọn)</label>
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="VD: Mình muốn xem vào buổi chiều nếu được ạ." style={{ ...input, resize: "vertical" }} />
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button className="btn-primary" onClick={() => onSubmit(date, note)} style={{ flex: 1, border: "none", borderRadius: 12, padding: 13, font: `700 15px ${C.sans}`, background: C.primary, color: "#fff", cursor: "pointer" }}>Gửi yêu cầu</button>
          <button onClick={onClose} style={{ border: `1px solid ${C.border}`, borderRadius: 12, padding: "13px 20px", font: `600 15px ${C.sans}`, background: "#fff", color: C.text, cursor: "pointer" }}>Huỷ</button>
        </div>
      </div>
    </div>
  );
}
