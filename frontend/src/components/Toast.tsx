import type { CSSProperties } from "react";

export interface ToastState { text: string; kind?: "ok" | "err"; id: number; }

export default function Toast({ toast }: { toast: ToastState | null }) {
  if (!toast) return null;
  const style: CSSProperties = {
    position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)", zIndex: 90,
    padding: "13px 22px", borderRadius: 12, fontWeight: 600, fontSize: 14.5,
    boxShadow: "0 10px 30px rgba(31,28,24,.22)", animation: "toastIn .26s ease",
    display: "flex", alignItems: "center", gap: 9,
    background: toast.kind === "err" ? "#b0432b" : "#29251f", color: "#fff",
  };
  return <div style={style}>{toast.text}</div>;
}
