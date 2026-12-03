import { Link } from "react-router";

// Catch-all route (path="*"): shown when no other route matches
export default function NotFound() {
  return (
    <section className="container-page py-24 text-center">
      <p className="font-display text-8xl font-extrabold text-caramel">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold">This page spilled its coffee</h1>
      <p className="mt-2 text-mocha">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn-primary mt-8">Back to Home</Link>
    </section>
  );
}
