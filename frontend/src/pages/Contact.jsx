import { useEffect, useState } from "react";
import { getCafeInfo, getHours, sendMessage, formatTime, todayInCebu } from "../api.js";
import OpenBadge from "../components/OpenBadge.jsx";

const emptyForm = { name: "", email: "", message: "" };

export default function Contact() {
  const [info, setInfo] = useState({});
  const [hours, setHours] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    getCafeInfo().then(setInfo).catch(() => {});
    getHours().then(setHours).catch(() => {});
  }, []);

  const address = info.address || "Cebu City, Cebu, Philippines";
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent("Ess Cafe, " + address)}&output=embed`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent("Ess Cafe, " + address)}`;
  const today = todayInCebu();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await sendMessage(form);
      setSent(true);
      setForm(emptyForm);
      setErrors({});
    } catch (err) {
      // The backend sends { field: "error message" } when the form is invalid
      setErrors(err instanceof Error ? { form: "Something went wrong. Please try again." } : err);
    } finally {
      setSending(false);
    }
  };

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
                <p className="font-medium">{c.value}</p>
              )}
            </div>
          </div>
        ))}
      </section>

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
          <a href={directions} target="_blank" rel="noreferrer" className="btn-primary mt-5">
            🧭 Get Directions
          </a>
        </div>

        <div className="card lg:col-span-2">
          <h2 className="font-display text-2xl font-bold">Opening Hours</h2>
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

          {sent ? (
            <div className="card mt-8 text-center">
              <p className="text-5xl">☕</p>
              <h3 className="mt-3 font-display text-2xl font-bold">Thank you!</h3>
              <p className="mt-2 text-mocha">We got your message and will get back to you soon.</p>
              <button onClick={() => setSent(false)} className="btn-primary mt-6">Send another</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="card mt-8 space-y-5" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Name" error={errors.name}>
                  <input name="name" value={form.name} onChange={handleChange} className="input" placeholder="Juan Dela Cruz" />
                </Field>
                <Field label="Email" error={errors.email}>
                  <input name="email" type="email" value={form.email} onChange={handleChange} className="input" placeholder="juan@email.com" />
                </Field>
              </div>
              <Field label="Message" error={errors.message}>
                <textarea name="message" rows="5" value={form.message} onChange={handleChange} className="input resize-none" placeholder="Write your message…" />
              </Field>
              {errors.form && <p className="text-sm text-berry">{errors.form}</p>}
              <button type="submit" disabled={sending} className="btn-primary w-full justify-center disabled:opacity-60">
                {sending ? "Sending…" : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </section>
    </>
  );
}

// Label + input + error message
function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {error && <span className="mt-1 block text-sm text-berry">{error}</span>}
    </label>
  );
}
