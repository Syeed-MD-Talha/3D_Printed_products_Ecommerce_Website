import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { request } from "../api";

export default function LoginPage({ onSessionChange, setNotice, setError }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    try {
      const result = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setForm({ email: "", password: "" });
      setNotice("Welcome back.");
      await onSessionChange();
      navigate(result?.user?.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="flex-grow flex items-center justify-center px-margin-mobile md:px-margin-desktop py-20 relative z-10 bg-drafting-grid">
      <div className="w-full max-w-md bg-surface-container-lowest border border-primary p-12 relative">
        {/* Corner markings */}
        <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-primary -translate-x-px -translate-y-px"></div>
        <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-primary translate-x-px -translate-y-px"></div>
        <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-primary -translate-x-px translate-y-px"></div>
        <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-primary translate-x-px translate-y-px"></div>

        <div className="text-center mb-10">
          <h1 className="font-display text-headline-lg text-primary mb-2">Welcome Back</h1>
          <p className="font-body text-body-md text-on-surface-variant">Access your studio account</p>
        </div>

        <form onSubmit={submit} className="space-y-8">
          <div className="relative group">
            <label
              htmlFor="email"
              className="block font-label-sm text-label-sm text-on-surface-variant mb-1 uppercase"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-hairline"
            />
          </div>

          <div className="relative group">
            <div className="flex justify-between items-end mb-1">
              <label
                htmlFor="password"
                className="block font-label-sm text-label-sm text-on-surface-variant uppercase"
              >
                Password
              </label>
              <span className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors duration-300 underline underline-offset-2 cursor-pointer">
                Forgot Password?
              </span>
            </div>
            <input
              id="password"
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-hairline"
            />
          </div>

          <div className="pt-4">
            <button type="submit" className="w-full btn-primary">
              Sign In
            </button>
          </div>
        </form>

        <div className="mt-8 text-center">
          <p className="font-body text-body-md text-on-surface-variant">
            Don't have an account?
            <Link
              to="/register"
              className="text-primary hover:text-secondary font-label-lg text-label-lg underline underline-offset-4 transition-colors duration-300 ml-2"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
