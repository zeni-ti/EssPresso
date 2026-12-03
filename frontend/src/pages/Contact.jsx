import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { formatTime, todayInCebu } from "../api.js";
import OpenBadge from "../components/OpenBadge.jsx";

const API_URL = import.meta.env.VITE_API_URL;

export default function Contact() {
  const [info, setInfo] = useState({});
  const [hours, setHours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);

  // Call the hook at the top; call navigate() later, after the form saves
  const navigate = useNavigate();


  // Load the cafe details and opening hours when the page mounts
  useEffect(() => {
    let ignore = false;

    async function loadCafe() {
      try {
        const infoRes = await fetch(API_URL + "/api/cafe/info");
        if (!infoRes.ok) {
          throw new Error("The server answered " + infoRes.status);
        }
        const infoData = await infoRes.json();

        const hoursRes = await fetch(API_URL + "/api/cafe/hours");
        if (!hoursRes.ok) {
          throw new Error("The server answered " + hoursRes.status);
        }
        const hoursData = await hoursRes.json();

        if (!ignore) {
          setInfo(infoData);
          setHours(hoursData);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      }
      if (!ignore) setLoading(false);
    }

    loadCafe();
    return () => {
      ignore = true;
    };
  }, []);

  // One handler for every input, using the input's name
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();
    if (!name || !email || !message) {
      setErrors({ form: "Please fill in your name, email and message." });
      return;
    }

    setSending(true);
    try {
      const res = await fetch(API_URL + "/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      // 400: the server checked the form and sent back { field: "error message" }
      if (res.status === 400) {
        setErrors(await res.json());
        setSending(false);
        return;
      }
      if (!res.ok) {
        throw new Error("The server answered " + res.status);
      }
      // Saved: go to the thank-you page. replace: Back skips the finished form.
      navigate("/message-sent", { replace: true });
    } catch (err) {
      setErrors({ form: err.message });
      setSending(false);
    }
  }

  const address = info.address || "Cebu City, Cebu, Philippines";
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent("Ess Cafe, " + address)}&output=embed`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent("Ess Cafe, " + address)}`;
  const today = todayInCebu();

  const contactCards = [
    { icon: "📍", label: "Address", value: address },
    { icon: "📞", label: "Phone", value: info.phone, href: info.phone && `tel:${info.phone.replace(/\s/g, "")}` },
    { icon: "✉️", label: "Email", value: info.email, href: info.email && `mailto:${info.email}` },
  ];

  return (
    <>
      {/* Header */}
      <section className="bg-espresso py-16 text-center text-cream">
        <p className="eyebrow">Come say hi</p>
        <h1 className="mt-2 font-display text-5xl font-extrabold">
          Location <span className="italic text-caramel">&</span> Contact
        </h1>
        <div className="mt-5 flex justify-center">
          <OpenBadge full />
        </div>
      </section>

      {/* Contact cards */}
      <section className="container-page -mt-8 grid gap-4 md:grid-cols-3">
        {contactCards.map((c) => (
          <div key={c.label} className="card flex items-start gap-4 shadow-lg">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-caramel/15 text-2xl">
              {c.icon}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-caramel">{c.label}</p>
              {c.href ? (
                <a href={c.href} className="font-medium hover:text-caramel-dark">{c.value}</a>
              ) : (
                <p className="font-medium">{c.value || "..."}</p>
              )}
            </div>
          </div>
        ))}
      </section>

      {error && (
        <p className="container-page mt-8">
          <span className="block rounded-2xl bg-berry/10 p-4 text-berry">{error}</span>
        </p>
      )}

      {/* Map + hours */}
      <section className="container-page grid gap-8 py-16 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="overflow-hidden rounded-3xl shadow-lg ring-1 ring-latte">
            <iframe
              title="Ess Cafe map"
              src={mapSrc}
              className="h-80 w-full lg:h-[420px]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          {/* A link to another website stays a plain <a href> */}
          <a href={directions} target="_blank" rel="noreferrer" className="btn-primary mt-5">
            🧭 Get Directions
          </a>
        </div>

        <div className="card lg:col-span-2">
          <h2 className="font-display text-2xl font-bold">Opening Hours</h2>
          {loading && <p className="mt-5 text-mocha">Loading hours...</p>}
          <ul className="mt-5 divide-y divide-latte">
            {hours.map((h) => {
              const isToday = h.dayOfWeek === today;
              return (
                <li
                  key={h.dayOfWeek}
                  className={`flex justify-between rounded-xl px-3 py-3 text-sm ${
                    isToday ? "bg-espresso font-semibold text-cream" : ""
                  }`}
                >
                  <span className="capitalize">
                    {h.dayOfWeek.toLowerCase()}
                    {isToday && <span className="ml-2 text-caramel">• Today</span>}
                  </span>
                  <span>{h.closed ? "Closed" : `${formatTime(h.openTime)} – ${formatTime(h.closeTime)}`}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex gap-3">
            {info.facebookUrl && (
              <a href={info.facebookUrl} target="_blank" rel="noreferrer"
                 className="rounded-full bg-latte px-4 py-2 text-sm font-semibold hover:bg-caramel hover:text-white">
                Facebook
              </a>
            )}
            {info.instagramUrl && (
              <a href={info.instagramUrl} target="_blank" rel="noreferrer"
                 className="rounded-full bg-latte px-4 py-2 text-sm font-semibold hover:bg-caramel hover:text-white">
                Instagram
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Contact form */}
      <section className="bg-latte/60 py-16">
        <div className="container-page max-w-2xl">
          <div className="text-center">
            <p className="eyebrow">Questions or feedback?</p>
            <h2 className="section-title mt-2">Send us a message</h2>
          </div>

          <form onSubmit={handleSubmit} className="card mt-8 space-y-5" noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Name</span>
                <input name="name" value={form.name} onChange={handleChange} className="input" placeholder="Juan Dela Cruz" />
                {errors.name && <span className="mt-1 block text-sm text-berry">{errors.name}</span>}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Email</span>
                <input name="email" type="email" value={form.email} onChange={handleChange} className="input" placeholder="juan@email.com" />
                {errors.email && <span className="mt-1 block text-sm text-berry">{errors.email}</span>}
              </label>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Message</span>
              <textarea name="message" rows="5" value={form.message} onChange={handleChange} className="input resize-none" placeholder="Write your message..." />
              {errors.message && <span className="mt-1 block text-sm text-berry">{errors.message}</span>}
            </label>
            {errors.form && <p className="text-sm text-berry">{errors.form}</p>}
            <button type="submit" disabled={sending} className="btn-primary w-full justify-center disabled:opacity-60">
              {sending ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
