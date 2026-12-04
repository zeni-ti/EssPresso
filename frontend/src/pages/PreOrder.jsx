import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { getMenu, getCategories, createPreOrder, addPreOrderItem, getMyPreOrders, identifyCustomer } from "../api.js";
import { peso, formatTime } from "../api.js";

const STATUS_COLORS = {
  PENDING: "bg-berry/20 text-berry border-berry/30",
  PREPARING: "bg-caramel/20 text-caramel border-caramel/30",
  READY: "bg-matcha/20 text-matcha border-matcha/30",
  COMPLETED: "bg-caramel/20 text-caramel border-caramel/30",
  CANCELLED: "bg-latte/20 text-espresso border-latte/30",
};

const statusBadge = (status) => {
  const color = STATUS_COLORS[status] || "bg-latte/20 text-espresso border-latte/30";
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${color}`}>
      {status}
    </span>
  );
};

const STORAGE_KEY = "esscafe_customer_phone";

export default function PreOrder() {
  const navigate = useNavigate();
  const [step, setStep] = useState("menu"); // "menu" | "success" | "my-orders"
  const [showMyOrders, setShowMyOrders] = useState(false);

  // Menu data
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loadingMenu, setLoadingMenu] = useState(true);

  // Cart (order items)
  const [cart, setCart] = useState([]); // { menuItemId, quantity, menuItem }

  // Form
  const [pickupTime, setPickupTime] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // My orders
  const [myOrders, setMyOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [customerId, setCustomerId] = useState(null);

  // Load saved phone from localStorage
  useEffect(() => {
    const savedPhone = localStorage.getItem(STORAGE_KEY);
    if (savedPhone) {
      setPhone(savedPhone);
    }
  }, []);

  // Time slots (7 AM - 9 PM, 15 min intervals)
  const timeSlots = [];
  for (let h = 7; h <= 21; h++) {
    for (let m = 0; m < 60; m += 15) {
      const time = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`;
      timeSlots.push(time);
    }
  }

  // Load menu and categories
  useEffect(() => {
    Promise.all([getMenu(), getCategories()]).then(([items, cats]) => {
      setMenuItems(items);
      setCategories(["All", ...cats.map(c => c.name)]);
      setLoadingMenu(false);
    });
  }, []);

  const filteredItems = activeCategory === "All"
    ? menuItems.filter(item => item.available)
    : menuItems.filter(item => item.category === activeCategory && item.available);

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(c => c.menuItemId === item.id);
      if (existing) {
        return prev.map(c => c.menuItemId === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { menuItemId: item.id, quantity: 1, menuItem: item }];
    });
  };

  const updateQuantity = (menuItemId, quantity) => {
    if (quantity <= 0) {
      setCart(prev => prev.filter(c => c.menuItemId !== menuItemId));
    } else {
      setCart(prev => prev.map(c => c.menuItemId === menuItemId ? { ...c, quantity } : c));
    }
  };

  const getTotal = () => cart.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      setSubmitError("Please add at least one item to your order");
      return;
    }
    if (!pickupTime) {
      setSubmitError("Please select a pickup time");
      return;
    }
    if (!phone) {
      setSubmitError("Phone number is required");
      return;
    }
    if (!/^[0-9+\-\s]{10,15}$/.test(phone)) {
      setSubmitError("Invalid phone format");
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      // First, identify or create customer
      const { customerId: cid, isNew } = await identifyCustomer(phone, name || undefined);
      setCustomerId(cid);
      localStorage.setItem(STORAGE_KEY, phone);

      // Step 1: Create pre-order
      const preOrder = await createPreOrder({
        pickupTime,
        customer: { customerId: cid },
      });

      // Step 2: Add items
      for (const item of cart) {
        await addPreOrderItem(preOrder.orderId, {
          menuItemId: item.menuItemId,
          quantity: item.quantity,
        });
      }

      setStep("success");
      setCart([]);
      setPickupTime("");
    } catch (e) {
      // Handle stale localStorage (e.g., DB reseeded) - clear and retry once
      if (e.message?.includes("404") || e.message?.includes("Not Found")) {
        localStorage.removeItem(STORAGE_KEY);
        setCustomerId(null);
      }
      setSubmitError(e.message || "Failed to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const fetchMyOrders = useCallback(async () => {
    if (!phone) return;
    setLoadingOrders(true);
    try {
      // Re-identify to get current customerId (handles reseed)
      const { customerId: cid } = await identifyCustomer(phone);
      setCustomerId(cid);
      const data = await getMyPreOrders(cid);
      setMyOrders(data);
      setShowMyOrders(true);
      setStep("my-orders");
    } catch (e) {
      if (e.message?.includes("404") || e.message?.includes("Not Found")) {
        localStorage.removeItem(STORAGE_KEY);
        alert("Customer not found. Please re-enter your phone number.");
      } else {
        alert("Failed to load orders: " + e.message);
      }
    } finally {
      setLoadingOrders(false);
    }
  }, [phone]);

  const handleNewOrder = () => {
    setCart([]);
    setPickupTime("");
    setSubmitError("");
    setStep("menu");
    setShowMyOrders(false);
  };

  return (
    <div className="min-h-screen bg-cream">
      <section className="bg-espresso text-cream py-16 px-4">
        <div className="container-page max-w-4xl">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">Pre-Order for Pickup</h1>
          <p className="text-lg text-cream/80">Order ahead and skip the line. Your favorites, ready when you are.</p>
        </div>
      </section>

      <section className="container-page max-w-4xl py-8 px-4">
        {/* Step: Menu Selection */}
        {step === "menu" && (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Menu Items */}
            <div className="lg:col-span-2">
              <div className="mb-6 flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      activeCategory === cat
                        ? "bg-caramel text-white shadow-md"
                        : "bg-white text-espresso/70 hover:bg-cream/50"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {loadingMenu ? (
                <div className="py-12 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-3 border-caramel border-t-transparent mx-auto"></div>
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="text-center py-12 text-latte">
                  <p>No items available in this category</p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {filteredItems.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                    >
                      <div className="relative h-40 bg-latte/50">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl">
                            {item.category === "Coffee" && "☕"}
                            {item.category === "Non-Coffee" && "🍵"}
                            {item.category === "Pastries" && "🥐"}
                            {item.category === "Meals" && "🍽️"}
                          </div>
                        )}
                        {!item.available && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <span className="bg-berry text-white px-3 py-1 rounded-full text-sm font-medium">Sold Out</span>
                          </div>
                        )}
                        {item.tags && (
                          <span className="absolute top-2 left-2 bg-caramel text-white text-xs font-medium px-2 py-1 rounded">
                            {item.tags}
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-semibold text-espresso mb-1">{item.name}</h3>
                        <p className="text-sm text-espresso/60 mb-2 line-clamp-2">{item.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-espresso text-lg">{peso(item.price)}</span>
                          <button
                            onClick={() => addToCart(item)}
                            disabled={!item.available}
                            className="bg-caramel hover:bg-caramel/90 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24 h-fit">
                <h2 className="font-display text-xl font-bold text-espresso mb-4 flex items-center justify-between">
                  Your Order
                  {cart.length > 0 && (
                    <span className="bg-caramel text-white text-xs px-2 py-1 rounded-full">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)} items
                    </span>
                  )}
                </h2>

                {cart.length === 0 ? (
                  <div className="text-center py-8 text-latte">
                    <span className="text-4xl mb-2 block">🛒</span>
                    <p>Your cart is empty</p>
                    <p className="text-sm mt-1">Add items from the menu</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                      {cart.map((item) => (
                        <div key={item.menuItemId} className="flex items-center gap-3 p-3 bg-cream/50 rounded-xl">
                          <div className="w-12 h-12 bg-latte/50 rounded-lg flex items-center justify-center text-lg flex-shrink-0">
                            {item.menuItem.category === "Coffee" && "☕"}
                            {item.menuItem.category === "Non-Coffee" && "🍵"}
                            {item.menuItem.category === "Pastries" && "🥐"}
                            {item.menuItem.category === "Meals" && "🍽️"}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-espresso truncate">{item.menuItem.name}</p>
                            <p className="text-sm text-espresso/60">{peso(item.menuItem.price)} each</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                              className="w-8 h-8 rounded-lg bg-white border border-latte/50 flex items-center justify-center text-espresso hover:bg-cream/50"
                            >
                              −
                            </button>
                            <span className="w-8 text-center font-medium text-espresso">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                              className="w-8 h-8 rounded-lg bg-white border border-latte/50 flex items-center justify-center text-espresso hover:bg-cream/50"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-latte/50 pt-4 space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-espresso/70">Subtotal</span>
                        <span className="font-medium text-espresso">{peso(getTotal())}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-espresso/70">Estimated Tax</span>
                        <span className="font-medium text-espresso">{peso(getTotal() * 0.12)}</span>
                      </div>
                      <div className="flex justify-between font-semibold text-espresso pt-2 border-t border-latte/50">
                        <span>Total</span>
                        <span>{peso(getTotal() * 1.12)}</span>
                      </div>

                      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                        {submitError && (
                          <div className="p-3 bg-berry/10 border border-berry/30 text-berry rounded-lg text-sm">
                            {submitError}
                          </div>
                        )}

                        <div>
                          <label className="block text-sm font-medium text-espresso mb-1">Pickup Time <span className="text-berry">*</span></label>
                          <select
                            value={pickupTime}
                            onChange={(e) => setPickupTime(e.target.value)}
                            className="w-full px-4 py-2.5 border border-latte/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel focus:border-transparent"
                          >
                            <option value="">Select pickup time</option>
                            {timeSlots.map((t) => (
                              <option key={t} value={t}>{formatTime(t)}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-espresso mb-1">Phone Number <span className="text-berry">*</span></label>
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="0917 123 4567"
                            className="w-full px-4 py-2.5 border border-latte/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel focus:border-transparent"
                          />
                          <p className="text-xs text-latte mt-1">Used to identify your account.</p>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-espresso mb-1">Name (optional)</label>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name (for new customers)"
                            className="w-full px-4 py-2.5 border border-latte/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel focus:border-transparent"
                          />
                          <p className="text-xs text-latte mt-1">Used if this is your first time ordering.</p>
                        </div>

                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full bg-caramel hover:bg-caramel/90 text-white font-semibold py-3 px-4 rounded-lg transition-colors disabled:opacity-50"
                        >
                          {submitting ? "Placing Order..." : "Place Pre-Order"}
                        </button>
                      </form>
                    </div>
                  </>
                )}

                {/* View My Orders: works even when the cart is empty */}
                {cart.length === 0 && (
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Your phone, e.g. 0917 123 4567"
                    className="w-full mt-2 px-4 py-2.5 border border-latte/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel focus:border-transparent"
                  />
                )}
                <p className="text-center text-sm text-latte mt-4">
                  <button
                    type="button"
                    onClick={fetchMyOrders}
                    disabled={!phone || loadingOrders}
                    className="text-caramel hover:underline font-medium"
                  >
                    {loadingOrders ? "Loading..." : "View My Orders"}
                  </button>
                </p>

              </div>
            </div>
          </div>
        )}

        {/* Step: Success */}
        {step === "success" && (
          <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 text-center max-w-md mx-auto">
            <div className="w-16 h-16 bg-matcha/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">✅</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-espresso mb-2">Order Placed!</h2>
            <p className="text-cream mb-6">Your pre-order has been confirmed. We'll have it ready for pickup.</p>
            <div className="bg-cream rounded-xl p-4 mb-6 text-left">
              <p className="text-sm text-espresso/70 mb-1"><strong>Pickup Time:</strong> {formatTime(pickupTime)}</p>
              <p className="text-sm text-espresso/70 mb-1"><strong>Items:</strong> {cart.length} item(s)</p>
              <p className="text-sm text-espresso/70"><strong>Total:</strong> {peso(getTotal() * 1.12)}</p>
            </div>
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleNewOrder}
                className="bg-caramel hover:bg-caramel/90 text-white font-semibold py-2.5 px-6 rounded-lg transition-colors"
              >
                Place Another Order
              </button>
              <button
                onClick={fetchMyOrders}
                className="border border-latte/50 text-espresso font-semibold py-2.5 px-6 rounded-lg hover:bg-cream/50 transition-colors"
              >
                View My Orders
              </button>
            </div>
          </div>
        )}

        {/* Step: My Orders */}
        {step === "my-orders" && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden max-w-3xl mx-auto">
            <div className="p-6 border-b border-latte/50 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-espresso">My Pre-Orders</h2>
              <button
                onClick={handleNewOrder}
                className="text-caramel hover:underline text-sm font-medium"
              >
                ← New Order
              </button>
            </div>

            {loadingOrders ? (
              <div className="py-12 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-3 border-caramel border-t-transparent mx-auto"></div>
              </div>
            ) : myOrders.length === 0 ? (
              <div className="py-12 text-center text-latte">
                <p>No pre-orders found for this phone number.</p>
              </div>
            ) : (
              <div className="divide-y divide-latte/50">
                {myOrders.map((order) => (
                  <div key={order.orderId} className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-espresso">Order #{order.orderId}</span>
                        {statusBadge(order.status)}
                      </div>
                      <div className="text-sm text-espresso/70">
                        🕐 Pickup: {formatTime(order.pickupTime)}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {order.orderItems?.map((item, i) => (
                        <div key={i} className="flex items-center justify-between py-2 border-b border-latte/30 last:border-0">
                          <div className="flex items-center gap-3">
                            <span className="bg-caramel/10 text-caramel text-sm font-medium px-2 py-1 rounded">
                              {item.quantity}×
                            </span>
                            <span className="text-espresso">{item.menuItem?.name}</span>
                          </div>
                          <span className="font-medium text-espresso">{peso(item.subtotal)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-sm text-espresso/70">Total (incl. tax)</span>
                      <span className="font-bold text-espresso text-lg">{peso(order.totalAmount * 1.12)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}