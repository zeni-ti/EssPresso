import { useEffect, useState } from "react";
import { getStatus } from "../api.js";

// Shows "Open now" (green) or "Closed" (red), based on the cafe hours in the database.
export default function OpenBadge({ full = false }) {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    getStatus().then(setStatus).catch(() => setStatus(null));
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
