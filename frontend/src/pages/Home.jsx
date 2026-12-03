import { useEffect, useState } from "react";
import { Link } from "react-router";
import { formatTime, todayInCebu } from "../api.js";
import MenuCard from "../components/MenuCard.jsx";
import OpenBadge from "../components/OpenBadge.jsx";

const API_URL = import.meta.env.VITE_API_URL;

const HERO_PHOTO =
  "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1200&q=80&auto=format&fit=crop";

const highlights = [
  { icon: "🌱", title: "Locally Sourced", text: "Beans and ingredients from Cebu and Mindanao farms." },
  { icon: "🥐", title: "Baked Daily", text: "Fresh pastries out of the oven every morning." },
  { icon: "🛋️", title: "Cozy Corners", text: "A calm spot to study, work or catch up with friends." },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {
    let ignore = false;

    async function loadHome() {
      try {
        const res = await fetch(API_URL + "/api/menu/featured");
        if (!res.ok) {
          throw new Error("The server answered " + res.status);
        }
        const data = await res.json();

        const hoursRes = await fetch(API_URL + "/api/cafe/hours");
        if (!hoursRes.ok) {
          throw new Error("The server answered " + hoursRes.status);
        }
        const hours = await hoursRes.json();

        if (!ignore) {
          setFeatured(data);
          setToday(hours.find((h) => h.dayOfWeek === todayInCebu()));
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      }
      if (!ignore) setLoading(false);
    }

    loadHome();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      {/* ===== Hero ===== */}
      <section className="relative overflow-hidden bg-espresso text-cream">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-caramel/20 blur-3xl" />
        <div className="container-page relative grid items-center gap-12 py-20 md:grid-cols-2 md:py-28">
          <div>
            <p className="eyebrow">Freshly brewed in Cebu</p>
            <h1 className="mt-4 font-display text-5xl font-extrabold leading-tight sm:text-6xl">
              Slow sips, <br />
              <span className="italic text-caramel">warm moments.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg text-cream/75">
              Handcrafted coffee, fresh pastries and hearty meals, made with love at Ess Cafe.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/menu" className="btn-primary">View Menu →</Link>
              <Link to="/contact" className="btn-outline">Find Us</Link>
            </div>
          </div>

          {/* Photo + floating cards */}
          <div className="relative">
            <div
              className="aspect-[4/3] rounded-[2.5rem] bg-mocha bg-cover bg-center shadow-2xl ring-8 ring-white/5 md:aspect-[4/5]"
              style={{ backgroundImage: `url(${HERO_PHOTO})` }}
            />
            <div className="absolute -bottom-6 -left-4 rounded-2xl bg-cream p-4 text-espresso shadow-xl sm:-left-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-caramel">Today</p>
              <p className="font-display text-lg font-bold">
                {today && !today.closed
                  ? `${formatTime(today.openTime)} – ${formatTime(today.closeTime)}`
                  : "See our hours"}
              </p>
              <div className="mt-1"><OpenBadge /></div>
            </div>
            <div className="absolute -right-2 top-8 rotate-6 rounded-2xl bg-caramel px-4 py-3 text-white shadow-xl">
              <p className="text-xs font-semibold">Best Seller</p>
              <p className="font-display text-lg font-bold">Spanish Latte</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Highlights ===== */}
      <section className="container-page py-20">
        <div className="text-center">
          <p className="eyebrow">Why Ess Cafe</p>
          <h2 className="section-title mt-2">More than just coffee</h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {highlights.map((h) => (
            <div key={h.title} className="card text-center transition hover:-translate-y-1 hover:shadow-lg">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-latte text-3xl">
                {h.icon}
              </div>
              <h3 className="mt-4 font-display text-xl font-bold">{h.title}</h3>
              <p className="mt-2 text-sm text-mocha">{h.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== Best sellers (from the database) ===== */}
      <section className="bg-latte/60 py-20">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Customer favorites</p>
              <h2 className="section-title mt-2">Our Best Sellers</h2>
            </div>
            <Link to="/menu" className="font-semibold text-caramel-dark hover:underline">
              See full menu →
            </Link>
          </div>

          {loading && <p className="mt-10 text-mocha">Loading our favorites...</p>}
          {error && <p className="mt-10 rounded-2xl bg-berry/10 p-4 text-berry">{error}</p>}

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* ===== Call to action ===== */}
      <section className="container-page py-20">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-caramel px-8 py-14 text-center text-white shadow-xl shadow-caramel/30">
          <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-12 -right-6 h-48 w-48 rounded-full bg-espresso/10" />
          <h2 className="relative font-display text-3xl font-bold sm:text-4xl">Come visit us in Cebu</h2>
          <p className="relative mx-auto mt-3 max-w-lg text-white/90">
            Your table and your favorite cup are waiting. Check our location, hours and how to reach us.
          </p>
          <Link
            to="/contact"
            className="relative mt-8 inline-flex rounded-full bg-espresso px-7 py-3 font-semibold text-cream transition hover:-translate-y-0.5 hover:bg-black"
          >
            Get Directions
          </Link>
        </div>
      </section>
    </>
  );
}
