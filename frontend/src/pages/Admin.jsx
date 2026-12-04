import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router";
import { adminLogin, getReservations, getPreOrders, updateReservationStatus, updatePreOrderStatus, deleteReservation, deletePreOrder } from "../api.js";
import { peso, formatDateDisplay, formatTime } from "../api.js";

const STATUS_COLORS = {
  PENDING: "bg-berry/20 text-berry border-berry/30",
  CONFIRMED: "bg-matcha/20 text-matcha border-matcha/30",
  CANCELLED: "bg-latte/20 text-espresso border-latte/30",
  COMPLETED: "bg-caramel/20 text-caramel border-caramel/30",
  PREPARING: "bg-caramel/20 text-caramel border-caramel/30",
  READY: "bg-matcha/20 text-matcha border-matcha/30",
};

const STATUS_OPTIONS = {
  reservation: ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"],
  preOrder: ["PENDING", "PREPARING", "READY", "COMPLETED", "CANCELLED"],
};

export default function Admin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState("reservations");
  const [reservations, setReservations] = useState([]);
  const [preOrders, setPreOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Check if already logged in (from sessionStorage)
  useEffect(() => {
    const saved = sessionStorage.getItem("adminUser");
    if (saved) {
      setIsLoggedIn(true);
      fetchData();
    }
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [res, pre] = await Promise.all([
        getReservations(),
        getPreOrders(),
      ]);
      setReservations(res);
      setPreOrders(pre);
    } catch (e) {
      setError("Failed to load data. Please log in again.");
      logout();
    } finally {
      setLoading(false);
    }
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    try {
      const data = await adminLogin(username, password);
      sessionStorage.setItem("adminUser", JSON.stringify(data));
      setIsLoggedIn(true);
      fetchData();
    } catch (e) {
      setLoginError(e.message || "Invalid username or password");
    }
  };

  const logout = () => {
    sessionStorage.removeItem("adminUser");
    setIsLoggedIn(false);
    setUsername("");
    setPassword("");
  };

  const handleStatusChange = async (type, id, newStatus) => {
    try {
      if (type === "reservation") {
        await updateReservationStatus(id, newStatus);
        setReservations(reservations.map(r => r.reservationId === id ? { ...r, status: newStatus } : r));
      } else {
        await updatePreOrderStatus(id, newStatus);
        setPreOrders(preOrders.map(p => p.orderId === id ? { ...p, status: newStatus } : p));
      }
    } catch (e) {
      alert("Failed to update status: " + e.message);
    }
  };

  const handleDelete = async (type, id) => {
    if (!confirm("Are you sure you want to delete this?")) return;
    try {
      if (type === "reservation") {
        await deleteReservation(id);
        setReservations(reservations.filter(r => r.reservationId !== id));
      } else {
        await deletePreOrder(id);
        setPreOrders(preOrders.filter(p => p.orderId !== id));
      }
    } catch (e) {
      alert("Failed to delete: " + e.message);
    }
  };

  const statusBadge = (status, type) => {
    const color = STATUS_COLORS[status] || "bg-latte/20 text-espresso border-latte/30";
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${color}`}>
        {status}
      </span>
    );
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
          <div className="text-center mb-8">
            <span className="text-4xl">☕</span>
            <h1 className="font-display text-3xl font-bold text-espresso mt-2">Ess Cafe Admin</h1>
            <p className="text-latte mt-1">Sign in to manage reservations & pre-orders</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {loginError && (
              <div className="bg-berry/10 border border-berry/30 text-berry p-3 rounded-lg text-sm">
                {loginError}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-espresso mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 border border-latte/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel focus:border-transparent"
                placeholder="admin"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-espresso mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 border border-latte/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel focus:border-transparent"
                placeholder="admin123"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full bg-caramel hover:bg-caramel/90 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors"
            >
              Sign In
            </button>
          </form>

          <p className="text-center text-sm text-latte mt-6">
            Default: <code className="bg-latte px-1.5 py-0.5 rounded">admin</code> / <code className="bg-latte px-1.5 py-0.5 rounded">admin123</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Admin Header */}
      <header className="bg-espresso text-cream">
        <div className="container-page flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚙️</span>
            <h1 className="font-display text-xl font-bold">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm opacity-80">Welcome, {username}</span>
            <button
              onClick={logout}
              className="px-4 py-1.5 border border-white/20 rounded-lg hover:bg-white/10 transition-colors text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="container-page py-8">
        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl p-1 mb-6 shadow-sm" role="tablist">
          <button
            role="tab"
            aria-selected={activeTab === "reservations"}
            onClick={() => setActiveTab("reservations")}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "reservations"
                ? "bg-caramel text-white shadow-md"
                : "text-espresso/70 hover:text-espresso"
            }`}
          >
            Reservations ({reservations.length})
          </button>
          <button
            role="tab"
            aria-selected={activeTab === "preOrders"}
            onClick={() => setActiveTab("preOrders")}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-colors ${
              activeTab === "preOrders"
                ? "bg-caramel text-white shadow-md"
                : "text-espresso/70 hover:text-espresso"
            }`}
          >
            Pre-Orders ({preOrders.length})
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-berry/10 border border-berry/30 text-berry rounded-lg text-sm">
            {error}
          </div>
        )}

        {loading && (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-3 border-caramel border-t-transparent"></div>
          </div>
        )}

        {/* Reservations Table */}
        {activeTab === "reservations" && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {reservations.length === 0 ? (
              <div className="py-12 text-center text-latte">
                <p className="text-lg">No reservations yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-espresso/5">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">ID</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">Customer</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">Date</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">Time</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">Guests</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-latte/50">
                    {reservations.map((r) => (
                      <tr key={r.reservationId} className="hover:bg-cream/50">
                        <td className="px-4 py-3 text-sm text-espresso/80">#{r.reservationId}</td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-espresso">{r.customer?.customerName || "—"}</div>
                          <div className="text-xs text-latte">{r.customer?.contactNumber || ""}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-espresso/80">{formatDateDisplay(r.reservationDate)}</td>
                        <td className="px-4 py-3 text-sm text-espresso/80">{formatTime(r.reservationTime)}</td>
                        <td className="px-4 py-3 text-sm text-espresso/80">{r.numberOfGuests}</td>
                        <td className="px-4 py-3">{statusBadge(r.status, "reservation")}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <select
                              value={r.status}
                              onChange={(e) => handleStatusChange("reservation", r.reservationId, e.target.value)}
                              className="text-xs px-2 py-1 border border-latte/50 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-caramel"
                            >
                              {STATUS_OPTIONS.reservation.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                            <button
                              onClick={() => handleDelete("reservation", r.reservationId)}
                              className="text-berry hover:text-berry/70 text-sm font-medium"
                              title="Delete"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Pre-Orders Table */}
        {activeTab === "preOrders" && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {preOrders.length === 0 ? (
              <div className="py-12 text-center text-latte">
                <p className="text-lg">No pre-orders yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-espresso/5">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">ID</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">Customer</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">Pickup Time</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">Items</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">Total</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-espresso/70 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-latte/50">
                    {preOrders.map((p) => (
                      <tr key={p.orderId} className="hover:bg-cream/50">
                        <td className="px-4 py-3 text-sm text-espresso/80">#{p.orderId}</td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-espresso">{p.customer?.customerName || "—"}</div>
                          <div className="text-xs text-latte">{p.customer?.contactNumber || ""}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-espresso/80">{formatTime(p.pickupTime)}</td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-espresso/80 max-w-xs truncate">
                            {p.orderItems?.map((item, i) => (
                              <span key={i} className="inline-block mr-1">{item.quantity}× {item.menuItem?.name}</span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-espresso">{peso(p.totalAmount)}</td>
                        <td className="px-4 py-3">{statusBadge(p.status, "preOrder")}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <select
                              value={p.status}
                              onChange={(e) => handleStatusChange("preOrder", p.orderId, e.target.value)}
                              className="text-xs px-2 py-1 border border-latte/50 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-caramel"
                            >
                              {STATUS_OPTIONS.preOrder.map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                            <button
                              onClick={() => handleDelete("preOrder", p.orderId)}
                              className="text-berry hover:text-berry/70 text-sm font-medium"
                              title="Delete"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}