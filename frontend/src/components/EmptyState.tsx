import { C } from "../lib/theme";

interface Props {
  icon: string;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ icon, title, subtitle, actionLabel, onAction }: Props) {
  return (
    <div style={{ textAlign: "center", padding: "80px 20px", color: C.muted }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>{icon}</div>
      <div style={{ fontWeight: 600, fontSize: 17, color: C.text, marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 14, marginBottom: actionLabel ? 18 : 0 }}>{subtitle}</div>
      {actionLabel && (
        <button className="btn-primary" onClick={onAction} style={{ border: "none", borderRadius: 11, padding: "12px 20px", font: `600 14px ${C.sans}`, background: C.primary, color: "#fff", cursor: "pointer" }}>{actionLabel}</button>
      )}
    </div>
  );
}
