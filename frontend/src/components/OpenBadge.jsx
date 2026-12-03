import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

// Shows "Open now" (green) or "Closed" (red), worked out by the backend from the cafe hours.
export default function OpenBadge({ full = false }) {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function loadStatus() {
      try {
        const res = await fetch(API_URL + "/api/cafe/status");
        if (!res.ok) {
          throw new Error("The server answered " + res.status);
        }
        const data = await res.json();
        if (!ignore) setStatus(data);
      } catch {
        // If the server is off, the badge is simply not shown
      }
    }

    loadStatus();
    return () => {
      ignore = true;
    };
  }, []);

  if (!status) return null;

  const color = status.open ? "bg-matcha" : "bg-berry";
  const text = full ? status.message : status.open ? "Open now" : "Closed";

  return (
    <span className={`inline-flex items-center gap-2 rounded-full ${color} px-3 py-1 text-xs font-semibold text-white`}>
      <span className="relative flex h-2 w-2">
        {status.open && <span className="absolute h-full w-full animate-ping rounded-full bg-white opacity-75" />}
        <span className="relative h-2 w-2 rounded-full bg-white" />
      </span>
      {text}
    </span>
  );
}
