export function fmtMoney(v: number): string {
  if (v >= 1e6) {
    const t = v / 1e6;
    const s = Number.isInteger(t) ? String(t) : t.toFixed(1).replace(".", ",");
    return s + " triệu";
  }
  return Math.round(v / 1e3) + " nghìn";
}

export function fmtFull(v: number): string {
  return v.toLocaleString("vi-VN") + "đ/tháng";
}

export function fmtDate(str?: string | null): string {
  if (!str) return "—";
  const p = str.split("-");
  if (p.length !== 3) return str;
  return `${p[2]}/${p[1]}/${p[0]}`;
}

export function initial(name?: string): string {
  return (name || "?").trim().charAt(0).toUpperCase();
}
