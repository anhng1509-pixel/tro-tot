import { useCallback, useEffect, useState } from "react";
import { api, setToken, getToken } from "./lib/api";
import type { User, Property, Booking, Filters, Role } from "./lib/types";
import Header, { type NavItem } from "./components/Header";
import Toast, { type ToastState } from "./components/Toast";
import BookingModal from "./components/BookingModal";
import Auth from "./screens/Auth";
import Search from "./screens/Search";
import Detail from "./screens/Detail";
import Favorites from "./screens/Favorites";
import MyBookings from "./screens/MyBookings";
import LandlordListings from "./screens/LandlordListings";
import LandlordBookings from "./screens/LandlordBookings";
import LandlordEditor, { type EditorPayload } from "./screens/LandlordEditor";

const BRAND = "Trọ Tốt";
const PER_ROW = 3;

const EMPTY_FILTERS: Filters = {
  q: "", district: "", roomType: "", priceMin: "", priceMax: "", sizeMin: "", sizeMax: "", sort: "newest",
};

type Screen = "auth" | "search" | "detail" | "favorites" | "myBookings" | "llListings" | "llEditor" | "llBookings";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [booted, setBooted] = useState(false);
  const [screen, setScreen] = useState<Screen>("auth");

  const [results, setResults] = useState<Property[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);

  const [current, setCurrent] = useState<Property | null>(null);
  const [favs, setFavs] = useState<Property[]>([]);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [myListings, setMyListings] = useState<Property[]>([]);
  const [received, setReceived] = useState<Booking[]>([]);
  const [editing, setEditing] = useState<Property | null>(null);
  const [bookingFor, setBookingFor] = useState<Property | null>(null);
  const [toast, setToastState] = useState<ToastState | null>(null);

  const showToast = useCallback((text: string, kind: "ok" | "err" = "ok") => {
    const id = Date.now();
    setToastState({ text, kind, id });
    setTimeout(() => setToastState((t) => (t && t.id === id ? null : t)), 2600);
  }, []);

  const go = useCallback((s: Screen) => { setScreen(s); window.scrollTo(0, 0); }, []);

  // ---- boot: restore session ----
  useEffect(() => {
    (async () => {
      if (getToken()) {
        try {
          const u = await api.me();
          setUser(u);
          setScreen(u.role === "landlord" ? "llListings" : "search");
        } catch {
          setToken(null);
        }
      }
      setBooted(true);
    })();
  }, []);

  // ---- district options (from all available listings) ----
  const loadDistricts = useCallback(async () => {
    try {
      const all = await api.listProperties({ status: "available" });
      setDistricts([...new Set(all.map((p) => p.area))].sort());
    } catch { /* ignore */ }
  }, []);

  // ---- search: fetch results on filter change (debounced) ----
  useEffect(() => {
    if (!user || screen !== "search") return;
    const handle = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.listProperties({
          status: "available",
          q: filters.q || undefined,
          district: filters.district || undefined,
          room_type: filters.roomType || undefined,
          price_min: filters.priceMin ? parseFloat(filters.priceMin.replace(",", ".")) * 1e6 : undefined,
          price_max: filters.priceMax ? parseFloat(filters.priceMax.replace(",", ".")) * 1e6 : undefined,
          size_min: filters.sizeMin ? parseInt(filters.sizeMin) : undefined,
          size_max: filters.sizeMax ? parseInt(filters.sizeMax) : undefined,
          sort: filters.sort,
        });
        setResults(res);
      } catch (e: any) {
        showToast(e.message || "Không tải được danh sách", "err");
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(handle);
  }, [user, screen, filters, showToast]);

  // ---- load per-screen data ----
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        if (screen === "favorites") setFavs(await api.listFavorites());
        else if (screen === "myBookings") setMyBookings(await api.myBookings());
        else if (screen === "llListings") setMyListings(await api.myProperties());
        else if (screen === "llBookings") setReceived(await api.receivedBookings());
        else if (screen === "search") loadDistricts();
      } catch (e: any) {
        showToast(e.message || "Có lỗi xảy ra", "err");
      }
    })();
  }, [user, screen, loadDistricts, showToast]);

  // ---- auth handlers ----
  async function afterAuth(res: { token: string; user: User }) {
    setToken(res.token);
    setUser(res.user);
    setFilters(EMPTY_FILTERS);
    go(res.user.role === "landlord" ? "llListings" : "search");
  }
  const handleLogin = async (email: string, password: string) => afterAuth(await api.login({ email, password }));
  const handleRegister = async (name: string, email: string, phone: string, password: string, role: Role) => {
    const res = await api.register({ name, email, phone, password, role });
    await afterAuth(res);
    showToast(`Chào mừng, ${res.user.username}!`);
  };
  const handleDemo = async (email: string) => {
    try { await afterAuth(await api.login({ email, password: "123456" })); }
    catch (e: any) { showToast(e.message || "Không đăng nhập được", "err"); }
  };
  const logout = () => { setToken(null); setUser(null); setScreen("auth"); window.scrollTo(0, 0); };

  // ---- open detail ----
  const openDetail = useCallback(async (id: number) => {
    try {
      const p = await api.getProperty(id);
      setCurrent(p);
      go("detail");
    } catch (e: any) { showToast(e.message || "Không mở được tin", "err"); }
  }, [go, showToast]);

  // ---- favorites toggle (used across cards + detail) ----
  const applyFavFlag = (id: number, on: boolean) => {
    const patch = (arr: Property[]) => arr.map((p) => (p.id === id ? { ...p, is_favorite: on } : p));
    setResults(patch);
    setCurrent((c) => (c && c.id === id ? { ...c, is_favorite: on } : c));
  };
  const toggleFav = useCallback(async (p: Property, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const on = !p.is_favorite;
    applyFavFlag(p.id, on);
    try {
      if (on) await api.addFavorite(p.id); else await api.removeFavorite(p.id);
      if (screen === "favorites") setFavs(await api.listFavorites());
      showToast(on ? "Đã lưu tin ♥" : "Đã bỏ lưu tin");
    } catch (err: any) {
      applyFavFlag(p.id, !on);
      showToast(err.message || "Có lỗi xảy ra", "err");
    }
  }, [screen, showToast]);

  // ---- booking ----
  const submitBooking = async (date: string, note: string) => {
    if (!bookingFor) return;
    try {
      await api.createBooking({ property_id: bookingFor.id, view_date: date, note });
      setBookingFor(null);
      setMyBookings(await api.myBookings());
      go("myBookings");
      showToast("Đã gửi yêu cầu xem nhà ✓");
    } catch (e: any) { showToast(e.message || "Không gửi được yêu cầu", "err"); }
  };

  // ---- landlord actions ----
  const saveListing = async (payload: EditorPayload) => {
    if (editing) await api.updateProperty(editing.id, payload);
    else await api.createProperty(payload);
    setMyListings(await api.myProperties());
    setEditing(null);
    go("llListings");
    showToast(editing ? "Đã lưu thay đổi ✓" : "Đã đăng tin thành công ✓");
  };
  const toggleListingStatus = async (p: Property) => {
    try {
      await api.setPropertyStatus(p.id, p.status === "available" ? "rented" : "available");
      setMyListings(await api.myProperties());
      showToast("Đã cập nhật trạng thái");
    } catch (e: any) { showToast(e.message || "Có lỗi xảy ra", "err"); }
  };
  const deleteListing = async (p: Property) => {
    if (!window.confirm("Xoá tin đăng này?")) return;
    try {
      await api.deleteProperty(p.id);
      setMyListings(await api.myProperties());
      showToast("Đã xoá tin đăng");
    } catch (e: any) { showToast(e.message || "Có lỗi xảy ra", "err"); }
  };
  const setBookingStatus = async (b: Booking, status: "approved" | "rejected") => {
    try {
      await api.setBookingStatus(b.id, status);
      setReceived(await api.receivedBookings());
      showToast(status === "approved" ? "Đã duyệt yêu cầu ✓" : "Đã từ chối yêu cầu");
    } catch (e: any) { showToast(e.message || "Có lỗi xảy ra", "err"); }
  };

  if (!booted) {
    return <div style={{ padding: 60, textAlign: "center", color: "#8a8073" }}>Đang tải…</div>;
  }

  if (!user) {
    return (
      <>
        <Auth brandName={BRAND} showDemoLogin onLogin={handleLogin} onRegister={handleRegister} onDemo={handleDemo} />
        <Toast toast={toast} />
      </>
    );
  }

  const isLandlord = user.role === "landlord";
  const pendingCount = received.filter((b) => b.status === "pending").length;
  const navItems: NavItem[] = isLandlord
    ? [
        { label: "Tin đăng của tôi", screen: "llListings" },
        { label: "Yêu cầu xem", screen: "llBookings", badge: pendingCount },
      ]
    : [
        { label: "Khám phá", screen: "search" },
        { label: "Tin đã lưu", screen: "favorites", badge: favs.length || undefined },
        { label: "Lịch xem của tôi", screen: "myBookings" },
      ];

  const startNew = () => { setEditing(null); go("llEditor"); };

  return (
    <div style={{ minHeight: "100vh" }}>
      {screen !== "auth" && (
        <Header
          brandName={BRAND}
          user={user}
          activeScreen={screen}
          navItems={navItems}
          showAdd={isLandlord}
          onNav={(s) => go(s as Screen)}
          onLogo={() => go(isLandlord ? "llListings" : "search")}
          onNewListing={startNew}
          onLogout={logout}
        />
      )}

      {screen === "search" && (
        <Search
          results={results} loading={loading} filters={filters} districts={districts} perRow={PER_ROW}
          setFilter={(patch) => setFilters((f) => ({ ...f, ...patch }))}
          clearFilters={() => setFilters(EMPTY_FILTERS)}
          onOpen={openDetail} onFav={(p, e) => toggleFav(p, e)}
        />
      )}

      {screen === "detail" && current && (
        <Detail
          property={current} user={user}
          onBack={() => go(isLandlord ? "llListings" : "search")}
          onFav={() => toggleFav(current)}
          onBook={() => setBookingFor(current)}
          onManage={() => { setEditing(current); go("llEditor"); }}
        />
      )}

      {screen === "favorites" && (
        <Favorites favs={favs} perRow={PER_ROW} onOpen={openDetail} onFav={(p, e) => toggleFav(p, e)} onGoSearch={() => go("search")} />
      )}

      {screen === "myBookings" && (
        <MyBookings bookings={myBookings} onOpen={openDetail} onGoSearch={() => go("search")} />
      )}

      {screen === "llListings" && (
        <LandlordListings
          listings={myListings} onNew={startNew} onOpen={openDetail}
          onEdit={(p) => { setEditing(p); go("llEditor"); }}
          onToggle={toggleListingStatus} onDelete={deleteListing}
        />
      )}

      {screen === "llEditor" && (
        <LandlordEditor editing={editing} onCancel={() => go("llListings")} onSave={saveListing} />
      )}

      {screen === "llBookings" && (
        <LandlordBookings
          bookings={received} onOpen={openDetail}
          onApprove={(b) => setBookingStatus(b, "approved")}
          onReject={(b) => setBookingStatus(b, "rejected")}
        />
      )}

      {bookingFor && (
        <BookingModal property={bookingFor} onClose={() => setBookingFor(null)} onSubmit={submitBooking} />
      )}

      <Toast toast={toast} />
    </div>
  );
}
