import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { peso } from "../api.js";
import { tagColors, categoryEmoji, splitTags } from "../components/MenuCard.jsx";

const API_URL = import.meta.env.VITE_API_URL;

// One page for every menu item: /menu/1, /menu/2, ...
export default function MenuItemDetail() {
  const { id } = useParams(); // on /menu/3 this is "3" (always text)
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");
  const [imgFailed, setImgFailed] = useState(false);


  // [id], not []: if the id in the address changes, fetch the new item.
  // The ignore flag skips an older answer that arrives late.
  useEffect(() => {
    let ignore = false;

    async function loadItem() {
      try {
        const res = await fetch(API_URL + "/api/menu/" + id);
        if (res.status === 404) {
          throw new Error("We couldn't find that menu item.");
        }
        if (!res.ok) {
          throw new Error("The server answered " + res.status);
        }
        const data = await res.json();
        if (!ignore) {
          setItem(data);
          setError("");
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      }
    }

    loadItem();
    return () => {
      ignore = true;
    };
  }, [id]);

  if (error) {
    return (
      <section className="container-page py-24 text-center">
        <p className="text-6xl">☕</p>
        <p className="mt-4 text-lg text-berry">{error}</p>
        <Link to="/menu" className="btn-primary mt-8">← Back to Menu</Link>
      </section>
    );
  }

  // The item in state is still null, or still the one from an older id
  if (!item || item.id !== Number(id)) {
    return <p className="container-page py-24 text-center text-mocha">Loading the item...</p>;
  }

  const soldOut = !item.available;

  return (
    <section className="container-page py-12 md:py-16">
      <Link to="/menu" className="font-semibold text-caramel-dark hover:underline">
        ← Back to Menu
      </Link>

      <div className="mt-6 grid items-start gap-10 md:grid-cols-2">
        {/* Photo */}
        <div className="relative aspect-square overflow-hidden rounded-[2.5rem] bg-latte shadow-xl">
          {item.imageUrl && !imgFailed ? (
            <img
              src={item.imageUrl}
              alt={item.name}
              onError={() => setImgFailed(true)}
              className={`h-full w-full object-cover ${soldOut ? "grayscale" : ""}`}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-9xl">
              {categoryEmoji[item.category] || "☕"}
            </div>
          )}
          {soldOut && (
            <div className="absolute inset-0 flex items-center justify-center bg-espresso/55">
              <span className="rotate-[-8deg] rounded-xl border-4 border-white px-6 py-2 font-display text-3xl font-bold uppercase tracking-wider text-white">
                Sold Out
              </span>
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <p className="eyebrow">{item.category}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">{item.name}</h1>

          <div className="mt-4 flex flex-wrap gap-2">
            {splitTags(item.tags).map((tag) => (
              <span
                key={tag}
                className={`rounded-full px-3 py-1 text-sm font-semibold ${tagColors[tag.toLowerCase()] || "bg-latte text-espresso"}`}
              >
                {tag}
              </span>
            ))}
          </div>

          <p className="mt-6 text-lg text-mocha">{item.description}</p>

          <p className={`mt-8 font-display text-4xl font-bold ${soldOut ? "text-mocha/50 line-through" : "text-espresso"}`}>
            {peso(item.price)}
          </p>
          <p className={`mt-2 font-semibold ${soldOut ? "text-berry" : "text-matcha"}`}>
            {soldOut ? "Sold out for today" : "Available today"}
          </p>

          <div className="card mt-8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-mocha">Craving this? Visit us in Cebu.</p>
            <Link to="/contact" className="btn-primary">Find Us</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
