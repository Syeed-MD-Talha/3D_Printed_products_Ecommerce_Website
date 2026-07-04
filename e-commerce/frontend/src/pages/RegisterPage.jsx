import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { request } from "../api";

export default function RegisterPage({ onSessionChange, setNotice, setError }) {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      await request("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({ name: "", email: "", password: "" });
      setNotice("Account created and signed in.");
      await onSessionChange();
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="flex-grow flex flex-col items-center justify-center py-24 px-margin-mobile md:px-margin-desktop relative z-10 bg-lattice">
      <div className="w-full max-w-md mx-auto flex flex-col gap-12 relative">
        {/* Structural hairline accents */}
        <div className="absolute -left-32 top-6 w-16 h-px bg-outline-variant hidden md:block"></div>
        <div className="absolute -right-32 bottom-24 w-16 h-px bg-outline-variant hidden md:block"></div>

        <div className="flex flex-col gap-2">
          <h1 className="font-display text-headline-lg md:text-display-lg text-primary text-center">
            Join the Studio
          </h1>
          <p className="font-body text-body-md text-on-surface-variant text-center mt-2">
            Establish your credentials for the gallery.
          </p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-8 w-full mt-4">
          <div className="flex flex-col gap-1 relative group">
            <label
              htmlFor="name"
              className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest absolute -top-5 left-0 transition-all group-focus-within:text-primary"
            >
              Full Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Jean Nouvel"
              className="input-hairline"
            />
          </div>

          <div className="flex flex-col gap-1 relative group mt-4">
            <label
              htmlFor="email"
              className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest absolute -top-5 left-0 transition-all group-focus-within:text-primary"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="studio@architecture.com"
              className="input-hairline"
            />
          </div>

          <div className="flex flex-col gap-1 relative group mt-4">
            <label
              htmlFor="password"
              className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest absolute -top-5 left-0 transition-all group-focus-within:text-primary"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="input-hairline"
            />
          </div>

          <button type="submit" className="mt-8 w-full btn-primary flex justify-center items-center gap-2">
            Register
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </form>

        <div className="w-full flex items-center justify-center gap-4 mt-8 opacity-70">
          <div className="h-px bg-outline-variant flex-grow"></div>
          <span className="font-label-sm text-label-sm text-on-surface-variant tracking-widest uppercase">
            Or
          </span>
          <div className="h-px bg-outline-variant flex-grow"></div>
        </div>

        <div className="text-center mt-4">
          <p className="font-body text-body-md text-on-surface-variant">
            Already part of the studio?
            <Link
              to="/login"
              className="text-primary border-b border-primary pb-0.5 hover:text-secondary hover:border-secondary transition-colors ml-1"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
