import type { User, Property, Booking } from "./types";

const BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

let token: string | null = localStorage.getItem("trotot_token");

export function setToken(t: string | null) {
  token = t;
  if (t) localStorage.setItem("trotot_token", t);
  else localStorage.removeItem("trotot_token");
}
export function getToken() {
  return token;
}

async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(BASE + path, { ...opts, headers: { ...headers, ...(opts.headers as any) } });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = (data && (data.detail || data.message)) || "Có lỗi xảy ra";
    throw new Error(typeof detail === "string" ? detail : "Có lỗi xảy ra");
  }
  return data as T;
}

// ---- Auth ----
export interface AuthResult { token: string; user: User; }
export const api = {
  register: (body: { name: string; email: string; phone: string; password: string; role: string }) =>
    req<AuthResult>("/api/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    req<AuthResult>("/api/auth/login", { method: "POST", body: JSON.stringify(body) }),
  me: () => req<User>("/api/auth/me"),

  // ---- Properties ----
  listProperties: (params: Record<string, string | number | undefined>) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== null) qs.set(k, String(v));
    });
    return req<Property[]>(`/api/properties?${qs.toString()}`);
  },
  myProperties: () => req<Property[]>("/api/properties/mine"),
  getProperty: (id: number) => req<Property>(`/api/properties/${id}`),
  createProperty: (body: any) => req<Property>("/api/properties", { method: "POST", body: JSON.stringify(body) }),
  updateProperty: (id: number, body: any) =>
    req<Property>(`/api/properties/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  setPropertyStatus: (id: number, status: string) =>
    req<Property>(`/api/properties/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
  deleteProperty: (id: number) => req<void>(`/api/properties/${id}`, { method: "DELETE" }),

  // ---- Favorites ----
  listFavorites: () => req<Property[]>("/api/favorites"),
  addFavorite: (id: number) => req<any>(`/api/favorites/${id}`, { method: "POST" }),
  removeFavorite: (id: number) => req<any>(`/api/favorites/${id}`, { method: "DELETE" }),

  // ---- Bookings ----
  createBooking: (body: { property_id: number; view_date: string; note: string }) =>
    req<Booking>("/api/bookings", { method: "POST", body: JSON.stringify(body) }),
  myBookings: () => req<Booking[]>("/api/bookings/mine"),
  receivedBookings: () => req<Booking[]>("/api/bookings/received"),
  setBookingStatus: (id: number, status: string) =>
    req<Booking>(`/api/bookings/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
};
