import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { createReservation, getReservations, getCafeInfo, getHours, getStatus, identifyCustomer } from "../api.js";
import { formatTime, formatDateForInput, formatDateDisplay } from "../api.js";

const STATUS_COLORS = {
  PENDING: "bg-berry/20 text-berry border-berry/30",
  CONFIRMED: "bg-matcha/20 text-matcha border-matcha/30",
  CANCELLED: "bg-latte/20 text-espresso border-latte/30",
  COMPLETED: "bg-caramel/20 text-caramel border-caramel/30",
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

export default function Reserve() {
  const navigate = useNavigate();
  const [step, setStep] = useState("form"); // "form" | "success" | "my-reservations"
  const [cafeInfo, setCafeInfo] = useState(null);
  const [hours, setHours] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    reservationDate: "",
    reservationTime: "",
    numberOfGuests: 2,
    phone: "",
    name: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // My reservations state
  const [myReservations, setMyReservations] = useState([]);
  const [loadingReservations, setLoadingReservations] = useState(false);
  const [customerId, setCustomerId] = useState(null);

  // Load saved phone from localStorage
  useEffect(() => {
    const savedPhone = localStorage.getItem(STORAGE_KEY);
    if (savedPhone) {
      setFormData(prev => ({ ...prev, phone: savedPhone }));
    }
  }, []);

  // Load cafe info and hours
  useEffect(() => {
    Promise.all([
      getCafeInfo(),
      getHours(),
      getStatus(),
    ]).then(([info, hrs, status]) => {
      setCafeInfo(info);
      setHours(hrs);
      setIsOpen(status?.isOpen ?? false);
    });
  }, []);

  // Min date is today
  const minDate = formatDateForInput(new Date());
  // Max date: 60 days from now
  const maxDate = formatDateForInput(new Date(Date.now() + 60 * 24 * 60 * 60 * 1000));

  // Generate time slots (7 AM - 9 PM, 30 min intervals)
  const timeSlots = [];
  for (let h = 7; h <= 21; h++) {
    for (let m = 0; m < 60; m += 30) {
      const time = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`;
      timeSlots.push(time);
    }
  }

  const validateForm = () => {
    const newErrors = {};
    if (!formData.reservationDate) newErrors.reservationDate = "Date is required";
    if (!formData.reservationTime) newErrors.reservationTime = "Time is required";
    if (!formData.numberOfGuests || formData.numberOfGuests < 1) newErrors.numberOfGuests = "At least 1 guest required";
    if (!formData.phone) newErrors.phone = "Phone number is required";
    else if (!/^[0-9+\-\s]{10,15}$/.test(formData.phone)) newErrors.phone = "Invalid phone format";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      // First, identify or create customer
      const { customerId: cid, isNew } = await identifyCustomer(formData.phone, formData.name || undefined);
      setCustomerId(cid);
      localStorage.setItem(STORAGE_KEY, formData.phone);

      const reservation = {
        reservationDate: formData.reservationDate,
        reservationTime: formData.reservationTime,
        numberOfGuests: Number(formData.numberOfGuests),
        customer: { customerId: cid },
      };
      await createReservation(reservation);
      setStep("success");
    } catch (e) {
      // Handle stale localStorage (e.g., DB reseeded) - clear and retry once
      if (e.message?.includes("404") || e.message?.includes("Not Found")) {
        localStorage.removeItem(STORAGE_KEY);
        setCustomerId(null);
      }
      setSubmitError(e.message || "Failed to create reservation. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const fetchMyReservations = useCallback(async () => {
    if (!formData.phone) return;
    setLoadingReservations(true);
    try {
      // Re-identify to get current customerId (handles reseed)
      const { customerId: cid } = await identifyCustomer(formData.phone);
      setCustomerId(cid);
      const data = await getReservations({ customerId: cid });
      setMyReservations(data);
      setStep("my-reservations");
    } catch (e) {
      if (e.message?.includes("404") || e.message?.includes("Not Found")) {
        localStorage.removeItem(STORAGE_KEY);
        alert("Customer not found. Please re-enter your phone number.");
      } else {
        alert("Failed to load reservations: " + e.message);
      }
    } finally {
      setLoadingReservations(false);
    }
  }, [formData.phone]);

  const handleNewReservation = () => {
    setFormData(prev => ({ ...prev, reservationDate: "", reservationTime: "", numberOfGuests: 2 }));
    setStep("form");
  };

  return (
    <div className="min-h-screen bg-cream">
      <section className="bg-espresso text-cream py-16 px-4">
        <div className="container-page max-w-2xl">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">Reserve a Table</h1>
          <p className="text-lg text-cream/80">Book your spot for a relaxed dining experience at Ess Cafe.</p>
        </div>
      </section>

      <section className="container-page max-w-2xl py-8 px-4">
        {/* Cafe Status */}
        <div className="mb-8 p-4 rounded-xl bg-white shadow-sm">
          <div className="flex items-center gap-3">
            <span className={`w-3 h-3 rounded-full ${isOpen ? "bg-matcha" : "bg-berry"}`} />
            <span className="font-semibold text-espresso">
              {isOpen ? "Open Now" : "Currently Closed"}
            </span>
            {cafeInfo && (
              <span className="text-sm text-latte ml-auto">{cafeInfo.address}</span>
            )}
          </div>
        </div>

        {/* Step: Form */}
        {step === "form" && (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6 md:p-8 space-y-6">
            <h2 className="font-display text-2xl font-bold text-espresso">New Reservation</h2>

            {submitError && (
              <div className="p-4 bg-berry/10 border border-berry/30 text-berry rounded-lg text-sm">
                {submitError}
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-espresso mb-1">Date <span className="text-berry">*</span></label>
                <input
                  type="date"
                  value={formData.reservationDate}
                  onChange={(e) => setFormData({ ...formData, reservationDate: e.target.value })}
                  min={minDate}
                  max={maxDate}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel focus:border-transparent ${
                    errors.reservationDate ? "border-berry" : "border-latte/50"
                  }`}
                />
                {errors.reservationDate && <p className="text-berry text-sm mt-1">{errors.reservationDate}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-espresso mb-1">Time <span className="text-berry">*</span></label>
                <select
                  value={formData.reservationTime}
                  onChange={(e) => setFormData({ ...formData, reservationTime: e.target.value })}
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel focus:border-transparent ${
                    errors.reservationTime ? "border-berry" : "border-latte/50"
                  }`}
                >
                  <option value="">Select a time</option>
                  {timeSlots.map((t) => (
                    <option key={t} value={t}>{formatTime(t)}</option>
                  ))}
                </select>
                {errors.reservationTime && <p className="text-berry text-sm mt-1">{errors.reservationTime}</p>}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-espresso mb-1">Number of Guests <span className="text-berry">*</span></label>
                <input
                  type="number"
                  value={formData.numberOfGuests}
                  onChange={(e) => setFormData({ ...formData, numberOfGuests: Number(e.target.value) })}
                  min="1"
                  max="20"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel focus:border-transparent ${
                    errors.numberOfGuests ? "border-berry" : "border-latte/50"
                  }`}
                />
                {errors.numberOfGuests && <p className="text-berry text-sm mt-1">{errors.numberOfGuests}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-espresso mb-1">Phone Number <span className="text-berry">*</span></label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="0917 123 4567"
                  className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel focus:border-transparent ${
                    errors.phone ? "border-berry" : "border-latte/50"
                  }`}
                />
                {errors.phone && <p className="text-berry text-sm mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-espresso mb-1">Name (optional)</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Your name (for new customers)"
                className="w-full px-4 py-2.5 border border-latte/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-caramel focus:border-transparent"
              />
              <p className="text-xs text-latte mt-1">Used if this is your first time booking.</p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-caramel hover:bg-caramel/90 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Booking..." : "Confirm Reservation"}
            </button>

            <p className="text-center text-sm text-latte">
              <button
                type="button"
                onClick={fetchMyReservations}
                disabled={!formData.phone || loadingReservations}
                className="text-caramel hover:underline font-medium"
              >
                {loadingReservations ? "Loading..." : "View My Reservations"}
              </button>
            </p>
          </form>
        )}

        {/* Step: Success */}
        {step === "success" && (
          <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8 text-center">
            <div className="w-16 h-16 bg-matcha/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">✅</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-espresso mb-2">Reservation Confirmed!</h2>
            <p className="text-cream mb-6">Your table has been reserved. We look forward to serving you.</p>
            <div className="bg-cream rounded-xl p-4 mb-6 text-left">
              <p className="text-sm text-espresso/70 mb-1"><strong>Date:</strong> {formatDateDisplay(formData.reservationDate)}</p>
              <p className="text-sm text-espresso/70 mb-1"><strong>Time:</strong> {formatTime(formData.reservationTime)}</p>
              <p className="text-sm text-espresso/70"><strong>Guests:</strong> {formData.numberOfGuests}</p>
            </div>
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleNewReservation}
                className="bg-caramel hover:bg-caramel/90 text-white font-semibold py-2.5 px-6 rounded-lg transition-colors"
              >
                Make Another Reservation
              </button>
              <button
                onClick={fetchMyReservations}
                className="border border-latte/50 text-espresso font-semibold py-2.5 px-6 rounded-lg hover:bg-cream/50 transition-colors"
              >
                View My Reservations
              </button>
            </div>
          </div>
        )}

        {/* Step: My Reservations */}
        {step === "my-reservations" && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-latte/50 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-espresso">My Reservations</h2>
              <button
                onClick={handleNewReservation}
                className="text-caramel hover:underline text-sm font-medium"
              >
                ← New Reservation
              </button>
            </div>

            {loadingReservations ? (
              <div className="py-12 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-3 border-caramel border-t-transparent mx-auto"></div>
              </div>
            ) : myReservations.length === 0 ? (
              <div className="py-12 text-center text-latte">
                <p>No reservations found for this phone number.</p>
              </div>
            ) : (
              <div className="divide-y divide-latte/50">
                {myReservations.map((r) => (
                  <div key={r.reservationId} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-semibold text-espresso">Reservation #{r.reservationId}</span>
                        {statusBadge(r.status)}
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-espresso/70">
                        <span>📅 {formatDateDisplay(r.reservationDate)}</span>
                        <span>🕐 {formatTime(r.reservationTime)}</span>
                        <span>👥 {r.numberOfGuests} guests</span>
                      </div>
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