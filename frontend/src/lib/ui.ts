import { C } from "./theme";
import type { CSSProperties } from "react";

export function statusBadge(status: string): { label: string; style: CSSProperties } {
  if (status === "available") {
    return {
      label: "Còn trống",
      style: {
        display: "inline-flex", alignItems: "center", padding: "4px 10px",
        borderRadius: 999, font: `600 12px ${C.sans}`, background: C.chipBg, color: C.chipText,
      },
    };
  }
  return {
    label: "Đã cho thuê",
    style: {
      display: "inline-flex", alignItems: "center", padding: "4px 10px",
      borderRadius: 999, font: `600 12px ${C.sans}`, background: "#efece6", color: C.muted,
    },
  };
}

export function bookingBadge(status: string): { label: string; style: CSSProperties } {
  const base: CSSProperties = {
    display: "inline-flex", alignItems: "center", padding: "5px 12px",
    borderRadius: 999, font: `600 12.5px ${C.sans}`, whiteSpace: "nowrap",
  };
  if (status === "approved") return { label: "Đã duyệt", style: { ...base, background: C.chipBg, color: C.chipText } };
  if (status === "rejected") return { label: "Từ chối", style: { ...base, background: C.dangerBg, color: C.danger } };
  return { label: "Chờ duyệt", style: { ...base, background: "#fbf1dd", color: "#9a6a12" } };
}

export const input: CSSProperties = {
  width: "100%", boxSizing: "border-box", padding: "12px 14px",
  border: `1px solid ${C.border}`, borderRadius: 11, background: "#fff",
  font: `400 15px ${C.sans}`, color: C.text,
};

export const label: CSSProperties = {
  display: "block", fontWeight: 600, fontSize: 13, color: C.label, marginBottom: 7,
};

export const primaryBtn: CSSProperties = {
  border: "none", borderRadius: 11, padding: "14px", font: `700 15px ${C.sans}`,
  background: C.primary, color: "#fff", cursor: "pointer",
};
