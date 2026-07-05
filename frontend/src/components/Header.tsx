import type { CSSProperties } from "react";
import { C } from "../lib/theme";
import type { User } from "../lib/types";
import { initial } from "../lib/format";

export interface NavItem {
  label: string;
  screen: string;
  badge?: number;
}

interface Props {
  brandName: string;
  user: User;
  activeScreen: string;
  navItems: NavItem[];
  showAdd: boolean;
  onNav: (screen: string) => void;
  onLogo: () => void;
  onNewListing: () => void;
  onLogout: () => void;
}

export default function Header(p: Props) {
  const navStyle = (on: boolean): CSSProperties => ({
    display: "inline-flex", alignItems: "center", gap: 7, background: "none",
    border: "none", cursor: "pointer", padding: "9px 12px", borderRadius: 9,
    font: `${on ? 700 : 600} 14.5px ${C.sans}`, color: on ? C.primary : C.muted2,
  });
  const isActive = (screen: string) =>
    p.activeScreen === screen || (screen === "search" && p.activeScreen === "detail");

  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 40, background: "rgba(247,244,239,.86)",
      backdropFilter: "blur(10px)", borderBottom: `1px solid ${C.borderSoft2}`,
    }}>
      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "0 24px", height: 66, display: "flex", alignItems: "center", gap: 26 }}>
        <button onClick={p.onLogo} style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", cursor: "pointer", padding: 0 }}>
          <span style={{ width: 32, height: 32, borderRadius: 9, background: C.primary, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 17 }}>T</span>
          <span style={{ fontWeight: 800, fontSize: 19, letterSpacing: "-.02em", color: C.text }}>{p.brandName}</span>
        </button>
        <nav style={{ display: "flex", alignItems: "center", gap: 4, marginLeft: 8 }}>
          {p.navItems.map((n) => (
            <button key={n.screen} onClick={() => p.onNav(n.screen)} style={navStyle(isActive(n.screen))}>
              <span>{n.label}</span>
              {!!n.badge && n.badge > 0 && (
                <span style={{ minWidth: 19, height: 19, padding: "0 5px", borderRadius: 999, background: C.primary, color: "#fff", fontSize: 11, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{n.badge}</span>
              )}
            </button>
          ))}
        </nav>
        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 14 }}>
          {p.showAdd && (
            <button className="btn-primary" onClick={p.onNewListing} style={{ border: "none", borderRadius: 10, padding: "10px 16px", font: `600 14px ${C.sans}`, background: C.primary, color: "#fff", cursor: "pointer" }}>+ Đăng tin</button>
          )}
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 34, height: 34, borderRadius: "50%", background: C.avatarBg, color: C.chipText, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14 }}>{initial(p.user.username)}</span>
            <div style={{ lineHeight: 1.15 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>{p.user.username}</div>
              <div style={{ fontSize: 11.5, color: C.muted }}>{p.user.role === "landlord" ? "Chủ nhà" : "Người thuê"}</div>
            </div>
          </div>
          <button onClick={p.onLogout} title="Đăng xuất" style={{ border: `1px solid ${C.border}`, background: "#fff", borderRadius: 9, padding: "8px 12px", font: `600 13px ${C.sans}`, color: C.muted2, cursor: "pointer" }}>Đăng xuất</button>
        </div>
      </div>
    </header>
  );
}
