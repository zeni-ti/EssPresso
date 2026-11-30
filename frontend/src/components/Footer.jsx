import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCafeInfo } from "../api.js";

export default function Footer() {
  const [info, setInfo] = useState({});

  useEffect(() => {
    getCafeInfo().then(setInfo).catch(() => {});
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
          <p>📍 {info.address}</p>
          <p className="mt-1">📞 {info.phone}</p>
          <p className="mt-1">✉️ {info.email}</p>
        </div>
      </div>

      <p className="border-t border-white/10 py-5 text-center text-xs text-cream/50">
        © {new Date().getFullYear()} Ess Cafe · Cebu, Philippines
      </p>
    </footer>
  );
}
