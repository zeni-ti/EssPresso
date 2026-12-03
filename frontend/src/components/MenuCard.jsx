import { useState } from "react";
import { Link } from "react-router";
import { peso } from "../api.js";

// Colors for each tag
export const tagColors = {
  "best seller": "bg-caramel text-white",
  vegan: "bg-matcha text-white",
  new: "bg-berry text-white",
};

// Emoji shown if a photo fails to load
export const categoryEmoji = { Coffee: "☕", "Non-Coffee": "🧋", Pastries: "🥐", Meals: "🍳" };

// Turns "Best Seller,Vegan" into ["Best Seller", "Vegan"]
export function splitTags(tags) {
  return (tags || "").split(",").map((t) => t.trim()).filter(Boolean);
}

// One card on the Menu and Home pages. The whole card links to /menu/:id.
export default function MenuCard({ item }) {
  const [imgFailed, setImgFailed] = useState(false);
  const soldOut = !item.available;

  return (
    <Link
      to={`/menu/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-latte transition hover:-translate-y-1 hover:shadow-xl"
    >
      {/* Photo */}
      <div className="relative aspect-[4/3] overflow-hidden bg-latte">
        {item.imageUrl && !imgFailed ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${soldOut ? "grayscale" : ""}`}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-6xl">
            {categoryEmoji[item.category] || "☕"}
          </div>
        )}

        {/* Tags */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {splitTags(item.tags).map((tag) => (
            <span
              key={tag}
              className={`rounded-full px-2.5 py-1 text-xs font-semibold shadow ${tagColors[tag.toLowerCase()] || "bg-white text-espresso"}`}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Sold out overlay */}
        {soldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-espresso/55">
            <span className="rotate-[-8deg] rounded-lg border-2 border-white px-4 py-1 font-display text-xl font-bold uppercase tracking-wider text-white">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* Text */}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-caramel">{item.category}</p>
        <h3 className="mt-1 font-display text-xl font-bold">{item.name}</h3>
        <p className="mt-2 flex-1 text-sm text-mocha">{item.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <p className={`text-lg font-bold ${soldOut ? "text-mocha/50 line-through" : "text-espresso"}`}>
            {peso(item.price)}
          </p>
          <span className="text-sm font-semibold text-caramel-dark group-hover:underline">View →</span>
        </div>
      </div>
    </Link>
  );
}
