import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { request } from "../api";

export default function RegisterPage({ onSessionChange, setNotice, setError }) {
  const [step, setStep] = useState("form");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submitDetails = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      await request("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setNotice("Verification code sent to your email.");
      setStep("otp");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const submitOtp = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      await request("/auth/register/verify", {
        method: "POST",
        body: JSON.stringify({ email: form.email, otp }),
      });
      setOtp("");
      setNotice("Account created and signed in.");
      await onSessionChange();
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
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
          <h1 className="font-display text-headline-lg text-primary mb-2">
            {step === "form" ? "Create Account" : "Verify Email"}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {step === "form"
              ? "Join 3D Craft BD"
              : `Enter the 6-digit code sent to ${form.email}`}
          </p>
        </div>

        {step === "form" ? (
          <form onSubmit={submitDetails} className="space-y-8">
            <div className="relative group">
              <label
                htmlFor="name"
                className="block font-label-sm text-label-sm text-on-surface-variant mb-1 uppercase"
              >
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-hairline"
              />
            </div>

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
              <label
                htmlFor="password"
                className="block font-label-sm text-label-sm text-on-surface-variant mb-1 uppercase"
              >
                Password
              </label>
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
              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Sending code..." : "Continue"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={submitOtp} className="space-y-8">
            <div className="relative group">
              <label
                htmlFor="otp"
                className="block font-label-sm text-label-sm text-on-surface-variant mb-1 uppercase"
              >
                Verification Code
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                className="input-hairline text-center tracking-[0.5em]"
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Verifying..." : "Create Account"}
              </button>
            </div>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setStep("form")}
                className="font-body text-body-md text-on-surface-variant hover:text-primary underline"
              >
                Back to registration
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 text-center">
          <p className="font-body text-body-md text-on-surface-variant">
            Already have an account?
            <Link
              to="/login"
              className="text-primary hover:text-secondary font-label-lg text-label-lg underline underline-offset-4 transition-colors duration-300 ml-2"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
