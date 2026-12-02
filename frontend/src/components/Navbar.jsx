import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import OpenBadge from "./OpenBadge.jsx";

const links = [
  { to: "/", label: "Home" },
  { to: "/menu", label: "Menu" },
  { to: "/reserve", label: "Reserve" },
  { to: "/pre-order", label: "Pre-Order" },
  { to: "/contact", label: "Location & Contact" },
  { to: "/admin", label: "Admin" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  // Close the mobile menu and scroll to top whenever the page changes
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const linkStyle = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-medium transition ${
      isActive ? "bg-caramel text-white" : "text-cream/80 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-espresso/95 backdrop-blur">
      <nav className="container-page flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">☕</span>
          <span className="font-display text-2xl font-bold text-cream">
            Ess <span className="text-caramel">Cafe</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={linkStyle}>
              {l.label}
            </NavLink>
          ))}
          <span className="ml-3">
            <OpenBadge />
          </span>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen(!open)}
          className="text-3xl text-cream md:hidden"
          aria-label="Toggle menu"
        >
          {open ? "×" : "☰"}
        </button>
      </nav>

      {/* Mobile links */}
      {open && (
        <div className="flex flex-col gap-1 border-t border-white/10 px-5 pb-4 pt-2 md:hidden">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={linkStyle}>
              {l.label}
            </NavLink>
          ))}
          <div className="px-4 pt-2">
            <OpenBadge />
          </div>
        </div>
      )}
    </header>
  );
}
