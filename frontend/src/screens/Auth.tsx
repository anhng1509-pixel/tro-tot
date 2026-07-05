import { useState, type CSSProperties } from "react";
import { C } from "../lib/theme";
import { input, label } from "../lib/ui";
import type { Role } from "../lib/types";

interface Props {
  brandName: string;
  showDemoLogin: boolean;
  onLogin: (email: string, password: string) => Promise<void>;
  onRegister: (name: string, email: string, phone: string, password: string, role: Role) => Promise<void>;
  onDemo: (email: string) => void;
}

export default function Auth({ brandName, showDemoLogin, onLogin, onRegister, onDemo }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<Role>("tenant");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const tabStyle = (on: boolean): CSSProperties => ({
    flex: 1, border: "none", cursor: "pointer", padding: 10, borderRadius: 9,
    font: `600 14px ${C.sans}`,
    background: on ? "#fff" : "transparent", color: on ? C.primary : C.muted,
    boxShadow: on ? "0 1px 3px rgba(0,0,0,.08)" : "none",
  });
  const roleCard = (on: boolean): CSSProperties => ({
    display: "flex", flexDirection: "column", gap: 3, alignItems: "flex-start", textAlign: "left",
    cursor: "pointer", padding: 13, borderRadius: 12, fontFamily: C.sans,
    background: on ? C.chipBg : "#fff", border: `1.5px solid ${on ? C.primary : C.border}`,
  });

  async function submit() {
    setError("");
    setBusy(true);
    try {
      if (mode === "login") {
        await onLogin(email, password);
      } else {
        if (!name.trim() || !email.trim() || !password.trim()) {
          setError("Vui lòng điền đầy đủ họ tên, email và mật khẩu.");
          return;
        }
        await onRegister(name, email, phone, password, role);
      }
    } catch (e: any) {
      setError(e.message || "Có lỗi xảy ra.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="scr" style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "1.05fr .95fr" }}>
      <div style={{ background: "linear-gradient(155deg,#12726a,#0c4f49)", color: "#eaf3f1", padding: "56px 60px", display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 11, position: "relative", zIndex: 2 }}>
          <span style={{ width: 38, height: 38, borderRadius: 10, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", color: C.primary, fontWeight: 800, fontSize: 20 }}>T</span>
          <span style={{ fontWeight: 800, fontSize: 22, letterSpacing: "-.02em" }}>{brandName}</span>
        </div>
        <div style={{ position: "relative", zIndex: 2, maxWidth: 460 }}>
          <h1 style={{ fontFamily: C.serif, fontWeight: 500, fontSize: 46, lineHeight: 1.12, letterSpacing: "-.01em", margin: "0 0 20px" }}>Tìm chỗ ở minh bạch, an toàn — kết nối trực tiếp với chủ nhà.</h1>
          <p style={{ fontSize: 16, lineHeight: 1.65, color: "#c8e0dc", margin: "0 0 30px" }}>Lọc theo giá, khu vực, diện tích và loại hình. Lưu tin yêu thích, đặt lịch xem chỉ trong vài chạm.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {["Hàng nghìn tin đăng đã xác thực", "Đặt lịch xem, chủ nhà duyệt ngay", "Không qua trung gian, không phí ẩn"].map((t) => (
              <div key={t} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 15, color: "#dbeeeb" }}>
                <span style={{ width: 26, height: 26, borderRadius: 8, background: "rgba(255,255,255,.14)", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>✓</span> {t}
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "relative", zIndex: 2, fontSize: 13, color: "#9fc8c2" }}>© 2026 {brandName} · Nền tảng cho thuê nhà</div>
        <div style={{ position: "absolute", right: -90, bottom: -90, width: 320, height: 320, borderRadius: "50%", background: "rgba(255,255,255,.05)" }} />
        <div style={{ position: "absolute", right: 60, top: 120, width: 150, height: 150, borderRadius: "50%", background: "rgba(255,255,255,.04)" }} />
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "48px 40px" }}>
        <div style={{ width: "100%", maxWidth: 400 }}>
          <div style={{ display: "flex", background: "#efe9df", borderRadius: 12, padding: 5, marginBottom: 26 }}>
            <button onClick={() => { setMode("login"); setError(""); }} style={tabStyle(mode === "login")}>Đăng nhập</button>
            <button onClick={() => { setMode("register"); setError(""); }} style={tabStyle(mode === "register")}>Đăng ký</button>
          </div>

          {mode === "register" && (
            <>
              <div style={{ marginBottom: 18 }}>
                <label style={{ ...label, marginBottom: 9 }}>Bạn là</label>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <button onClick={() => setRole("tenant")} style={roleCard(role === "tenant")}>
                    <span style={{ fontSize: 20 }}>🔑</span><span style={{ fontWeight: 600 }}>Người thuê</span><span style={{ fontSize: 12, color: C.muted }}>Tìm & thuê nhà</span>
                  </button>
                  <button onClick={() => setRole("landlord")} style={roleCard(role === "landlord")}>
                    <span style={{ fontSize: 20 }}>🏠</span><span style={{ fontWeight: 600 }}>Chủ nhà</span><span style={{ fontSize: 12, color: C.muted }}>Đăng tin cho thuê</span>
                  </button>
                </div>
              </div>
              <div style={{ marginBottom: 15 }}>
                <label style={label}>Họ và tên</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nguyễn Văn A" style={input} />
              </div>
              <div style={{ marginBottom: 15 }}>
                <label style={label}>Số điện thoại</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09xx xxx xxx" style={input} />
              </div>
            </>
          )}

          <div style={{ marginBottom: 15 }}>
            <label style={label}>Email</label>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ban@email.com" style={input} />
          </div>
          <div style={{ marginBottom: 18 }}>
            <label style={label}>Mật khẩu</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••" style={input}
              onKeyDown={(e) => { if (e.key === "Enter") submit(); }} />
          </div>

          {error && <div style={{ background: C.dangerBg, color: C.danger, borderRadius: 10, padding: "10px 13px", fontSize: 13.5, marginBottom: 16 }}>{error}</div>}

          <button className="btn-primary" disabled={busy} onClick={submit} style={{ width: "100%", border: "none", borderRadius: 11, padding: 14, font: `700 15px ${C.sans}`, background: C.primary, color: "#fff", cursor: "pointer", opacity: busy ? 0.7 : 1 }}>
            {busy ? "Đang xử lý…" : mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}
          </button>

          {showDemoLogin && (
            <div style={{ marginTop: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <span style={{ flex: 1, height: 1, background: C.borderSoft2 }} /><span style={{ fontSize: 12, color: "#a89f92" }}>hoặc dùng thử nhanh</span><span style={{ flex: 1, height: 1, background: C.borderSoft2 }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button onClick={() => onDemo("an@demo.vn")} style={{ border: `1px solid ${C.border}`, background: "#fff", borderRadius: 11, padding: 11, font: `600 13.5px ${C.sans}`, color: C.text, cursor: "pointer", display: "flex", flexDirection: "column", gap: 2, alignItems: "flex-start" }}><span>🔑 Người thuê</span><span style={{ fontSize: 11.5, color: C.muted, fontWeight: 400 }}>Minh An</span></button>
                <button onClick={() => onDemo("hanh@demo.vn")} style={{ border: `1px solid ${C.border}`, background: "#fff", borderRadius: 11, padding: 11, font: `600 13.5px ${C.sans}`, color: C.text, cursor: "pointer", display: "flex", flexDirection: "column", gap: 2, alignItems: "flex-start" }}><span>🏠 Chủ nhà</span><span style={{ fontSize: 11.5, color: C.muted, fontWeight: 400 }}>Cô Hạnh</span></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
