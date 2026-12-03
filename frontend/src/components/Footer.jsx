import { useEffect, useState } from "react";
import { Link } from "react-router";

const API_URL = import.meta.env.VITE_API_URL;

export default function Footer() {
  const [info, setInfo] = useState({});

  useEffect(() => {
    let ignore = false;

    async function loadInfo() {
      try {
        const res = await fetch(API_URL + "/api/cafe/info");
        if (!res.ok) {
          throw new Error("The server answered " + res.status);
        }
        const data = await res.json();
        if (!ignore) setInfo(data);
      } catch {
        // The footer keeps its default text if the server is off
      }
    }

    loadInfo();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <footer className="bg-espresso text-cream/80">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-2xl font-bold text-cream">
            ☕ Ess <span className="text-caramel">Cafe</span>
          </p>
          <p className="mt-3 text-sm">{info.tagline || "Slow sips, warm moments."}</p>
        </div>

        <div>
          <p className="mb-3 font-semibold text-cream">Explore</p>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-caramel">Home</Link></li>
            <li><Link to="/menu" className="hover:text-caramel">Menu</Link></li>
            <li><Link to="/contact" className="hover:text-caramel">Location & Contact</Link></li>
          </ul>
        </div>

        <div className="text-sm">
          <p className="mb-3 font-semibold text-cream">Visit us</p>
          <p>📍 {info.address || "Cebu City, Cebu, Philippines"}</p>
          {info.phone && <p className="mt-1">📞 {info.phone}</p>}
          {info.email && <p className="mt-1">✉️ {info.email}</p>}
        </div>
      </div>

      <p className="border-t border-white/10 py-5 text-center text-xs text-cream/50">
        © {new Date().getFullYear()} Ess Cafe · Cebu, Philippines
      </p>
    </footer>
  );
}
