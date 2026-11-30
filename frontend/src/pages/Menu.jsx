import { useEffect, useState } from "react";
import { getMenu, getCategories } from "../api.js";
import MenuCard from "../components/MenuCard.jsx";

export default function Menu() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load categories once
  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  // Load items whenever the category changes
  useEffect(() => {
    setLoading(true);
    getMenu(category)
      .then((data) => {
        setItems(data);
        setError("");
      })
      .catch(() => setError("Can't load the menu right now. Is the backend running?"))
      .finally(() => setLoading(false));
  }, [category]);

  const shown = items.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      {/* Header */}
      <section className="bg-espresso py-16 text-center text-cream">
        <p className="eyebrow">Ess Cafe</p>
        <h1 className="mt-2 font-display text-5xl font-extrabold">
          Our <span className="italic text-caramel">Menu</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md px-5 text-cream/75">
          From your morning coffee to an afternoon treat. Prices are in Philippine pesos.
        </p>
      </section>

      <section className="container-page py-12">
        {/* Filters */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {["All", ...categories].map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                  category === c
                    ? "bg-espresso text-cream shadow-md"
                    : "bg-white text-espresso ring-1 ring-latte hover:bg-latte"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="🔍  Search the menu…"
            className="input md:max-w-xs"
          />
        </div>

        {/* Tag legend */}
        <div className="mt-6 flex flex-wrap gap-4 text-xs text-mocha">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-caramel" /> Best Seller</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-matcha" /> Vegan</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-berry" /> New</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-mocha/50" /> Sold Out</span>
        </div>

        {/* Items */}
        {error && <p className="mt-10 rounded-2xl bg-berry/10 p-4 text-berry">{error}</p>}
        {loading && !error && <p className="mt-10 text-mocha">Brewing the menu…</p>}
        {!loading && !error && shown.length === 0 && (
          <p className="mt-10 text-center text-mocha">No items found. Try another search. ☕</p>
        )}

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </>
  );
}
