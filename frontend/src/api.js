// All calls to the Spring Boot backend live here.
// The backend's address comes from VITE_API_URL in frontend/.env (Lab 7 Step 11)
const API_URL = import.meta.env.VITE_API_URL;

async function request(path, options) {
  const res = await fetch(API_URL + "/api" + path, options);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw data || new Error("Request failed");
  return data;
}

export const getMenu = (category = "All") =>
  request("/menu?category=" + encodeURIComponent(category));
export const getCategories = () => request("/menu/categories");
export const getFeatured = () => request("/menu/featured");

export const getCafeInfo = () => request("/cafe/info");
export const getHours = () => request("/cafe/hours");
export const getStatus = () => request("/cafe/status");

export const sendMessage = (form) =>
  request("/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(form),
  });

// ---- Admin ----
export const adminLogin = (username, password) =>
  request("/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

// ---- Customer Identity (find-or-create by phone) ----
export const identifyCustomer = (phone, name) =>
  request("/customers/identify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, name }),
  });

// Normalize phone on frontend too (mirrors backend)
export const normalizePhone = (raw) => {
  if (!raw) return "";
  let digits = raw.replace(/[^0-9]/g, "");
  if (digits.startsWith("09")) digits = "63" + digits.slice(1);
  else if (digits.startsWith("639")) /* ok */;
  else if (digits.startsWith("+639")) digits = digits.slice(1);
  return "+" + digits;
};

// ---- Reservations ----
export const createReservation = (reservation) =>
  request("/reservations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reservation),
  });
export const getReservations = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request("/reservations" + (qs ? "?" + qs : ""));
};
export const getMyReservations = (customerId) => request("/reservations/customer/" + customerId);
export const getReservationById = (id) => request("/reservations/" + id);
export const updateReservationStatus = (id, status) =>
  request("/reservations/" + id + "/status", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
export const deleteReservation = (id) =>
  request("/reservations/" + id, { method: "DELETE" });

// ---- Pre-orders ----
export const createPreOrder = (preOrder) =>
  request("/pre-orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(preOrder),
  });
export const addPreOrderItem = (orderId, item) =>
  request("/pre-orders/" + orderId + "/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
export const getPreOrders = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  return request("/pre-orders" + (qs ? "?" + qs : ""));
};
export const getMyPreOrders = (customerId) => request("/pre-orders/customer/" + customerId);
export const getPreOrderById = (id) => request("/pre-orders/" + id);
export const updatePreOrderStatus = (id, status) =>
  request("/pre-orders/" + id + "/status", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
export const deletePreOrder = (id) =>
  request("/pre-orders/" + id, { method: "DELETE" });

// ---- small helpers ----

// "07:00:00" -> "7:00 AM"
export function formatTime(time) {
  if (!time) return "";
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

// 165 -> "₱165.00"
export const peso = (price) => "₱" + Number(price).toFixed(2);

// Today's day in Cebu, e.g. "MONDAY"
export const todayInCebu = () =>
  new Date()
    .toLocaleDateString("en-US", { weekday: "long", timeZone: "Asia/Manila" })
    .toUpperCase();

// Format date for input[type="date"]: "2026-12-15"
export const formatDateForInput = (date) => {
  if (!date) return "";
  const d = new Date(date);
  return d.toISOString().split("T")[0];
};

// Format LocalDate string for display: "Dec 15, 2026"
export const formatDateDisplay = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};
