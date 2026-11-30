// All calls to the Spring Boot backend live here.
// "/api" is forwarded to http://localhost:8080 by vite.config.js

async function request(path, options) {
  const res = await fetch("/api" + path, options);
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
