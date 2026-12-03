import { Link } from "react-router";

// The Contact form goes here with navigate() after the message is saved
export default function MessageSent() {
  return (
    <section className="container-page py-24">
      <div className="card mx-auto max-w-lg text-center">
        <p className="text-6xl">☕</p>
        <h1 className="mt-4 font-display text-3xl font-bold">Thank you!</h1>
        <p className="mt-2 text-mocha">We got your message and will get back to you soon.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">Back to Home</Link>
          <Link to="/menu" className="rounded-full px-6 py-3 font-semibold text-espresso ring-2 ring-latte hover:bg-latte">
            View Menu
          </Link>
        </div>
      </div>
    </section>
  );
}
