import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { request } from "../api";
import { useCart } from "../context/CartContext";

const PLACEHOLDER_IMAGE = "https://placehold.co/120x120?text=Product";

export default function CheckoutPage({ session }) {
  const { items, total, refreshCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const [message, setMessage] = useState({ type: "", text: "" });
  const [processing, setProcessing] = useState(false);
  const [bkashConfig, setBkashConfig] = useState({ enabled: true, message: "" });
  const [form, setForm] = useState({
    email: session?.email || "",
    firstName: "",
    lastName: "",
    address: "",
    apartment: "",
    city: "",
    postalCode: "",
  });

  useEffect(() => {
    request("/checkout/config")
      .then((data) => setBkashConfig(data))
      .catch(() => setBkashConfig({ enabled: false, message: "Could not verify bKash configuration." }));
  }, []);

  useEffect(() => {
    const status = searchParams.get("status");
    const trxId = searchParams.get("trx_id");

    if (status === "success") {
      setMessage({
        type: "success",
        text: trxId
          ? `Payment successful! Transaction ID: ${trxId}`
          : "Payment successful! Thank you for your order.",
      });
      refreshCart();
      // Remove query params so the message is tied to this page load.
      setSearchParams({}, { replace: true });
    } else if (status === "cancelled") {
      setMessage({ type: "error", text: "Payment was cancelled." });
      setSearchParams({}, { replace: true });
    } else if (status === "failed") {
      setMessage({ type: "error", text: "Payment failed. Please try again." });
      setSearchParams({}, { replace: true });
    } else if (status) {
      setMessage({ type: "error", text: `Payment status: ${status}` });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, refreshCart, setSearchParams]);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleCompleteOrder = async () => {
    setMessage({ type: "", text: "" });
    if (items.length === 0) {
      setMessage({ type: "error", text: "Your bag is empty." });
      return;
    }

    setProcessing(true);
    try {
      const data = await request("/checkout/payment", {
        method: "POST",
        body: JSON.stringify({}),
      });
      if (data.bkash_url) {
        window.location.href = data.bkash_url;
      } else {
        setMessage({ type: "error", text: "Could not start bKash payment." });
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: err.message || "Failed to start payment. Please try again.",
      });
    } finally {
      setProcessing(false);
    }
  };

  const buildWhatsAppUrl = () => {
    const WHATSAPP_NUMBER = "8801521569361";
    if (items.length === 0) {
      const text = encodeURIComponent("Hi, I'm interested in buying from 3D Craft BD.");
      return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
    }
    const lines = items
      .map(
        (item) =>
          `- ${item.name} × ${item.quantity} = ${Number(item.line_total).toFixed(2)} tk`
      )
      .join("\n");
    const text = encodeURIComponent(
      `Hi, I'd like to place an order:\n\n${lines}\n\nTotal: ${Number(total).toFixed(2)} tk`
    );
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
  };

  if (!session) {
    return (
      <main className="container-brand py-24 text-center">
        <h1 className="font-display text-headline-lg text-primary mb-4">Checkout</h1>
        <p className="font-body text-body-md text-on-surface-variant mb-8">
          Please log in to continue with checkout.
        </p>
        <Link to="/login" className="btn-primary">
          Log In
        </Link>
      </main>
    );
  }

  return (
    <main className="container-brand py-12 md:py-24">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter items-start">
        <div className="md:col-span-7 space-y-16">
          {message.text && (
            <div
              className={`p-4 border font-body text-body-md ${
                message.type === "success"
                  ? "border-secondary bg-surface-container-low text-on-secondary-container"
                  : "border-error bg-error-container text-on-error-container"
              }`}
            >
              {message.text}
            </div>
          )}

          <section>
            <div className="flex justify-between items-end mb-8 border-b border-primary pb-2">
              <h2 className="font-display text-headline-sm text-primary">Contact Information</h2>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {session?.email || "Log in"}
              </span>
            </div>
            <div className="space-y-6">
              <div className="relative pt-4">
                <label
                  htmlFor="email"
                  className="absolute top-0 left-0 font-label-sm text-label-sm text-on-surface-variant"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={update("email")}
                  placeholder="studio@example.com"
                  className="input-border-only"
                />
              </div>
              <div className="flex items-center gap-3 pt-4">
                <input
                  id="newsletter"
                  type="checkbox"
                  className="rounded-none border-outline text-secondary focus:ring-secondary focus:ring-offset-background bg-transparent w-5 h-5"
                />
                <label
                  htmlFor="newsletter"
                  className="font-body text-body-md text-on-surface-variant"
                >
                  Keep me updated on news and exclusive offers
                </label>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-8 border-b border-primary pb-2">
              <h2 className="font-display text-headline-sm text-primary">Shipping Address</h2>
            </div>
            <div className="space-y-6">
              <div className="relative pt-4">
                <label
                  htmlFor="country"
                  className="absolute top-0 left-0 font-label-sm text-label-sm text-on-surface-variant"
                >
                  Country/Region
                </label>
                <input
                  id="country"
                  type="text"
                  readOnly
                  value="Bangladesh"
                  className="input-border-only bg-surface-container-low text-on-surface-variant cursor-not-allowed"
                />
              </div>
              <div className="grid grid-cols-2 gap-gutter">
                <div className="relative pt-4">
                  <label
                    htmlFor="firstName"
                    className="absolute top-0 left-0 font-label-sm text-label-sm text-on-surface-variant"
                  >
                    First name
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    value={form.firstName}
                    onChange={update("firstName")}
                    className="input-border-only"
                  />
                </div>
                <div className="relative pt-4">
                  <label
                    htmlFor="lastName"
                    className="absolute top-0 left-0 font-label-sm text-label-sm text-on-surface-variant"
                  >
                    Last name
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    value={form.lastName}
                    onChange={update("lastName")}
                    className="input-border-only"
                  />
                </div>
              </div>
              <div className="relative pt-4">
                <label
                  htmlFor="address"
                  className="absolute top-0 left-0 font-label-sm text-label-sm text-on-surface-variant"
                >
                  Address
                </label>
                <input
                  id="address"
                  type="text"
                  value={form.address}
                  onChange={update("address")}
                  className="input-border-only"
                />
              </div>
              <div className="relative pt-4">
                <label
                  htmlFor="apartment"
                  className="absolute top-0 left-0 font-label-sm text-label-sm text-on-surface-variant"
                >
                  Apartment, suite, etc. (optional)
                </label>
                <input
                  id="apartment"
                  type="text"
                  value={form.apartment}
                  onChange={update("apartment")}
                  className="input-border-only"
                />
              </div>
              <div className="grid grid-cols-2 gap-gutter">
                <div className="relative pt-4">
                  <label
                    htmlFor="city"
                    className="absolute top-0 left-0 font-label-sm text-label-sm text-on-surface-variant"
                  >
                    City
                  </label>
                  <input
                    id="city"
                    type="text"
                    value={form.city}
                    onChange={update("city")}
                    className="input-border-only"
                  />
                </div>
                <div className="relative pt-4">
                  <label
                    htmlFor="postalCode"
                    className="absolute top-0 left-0 font-label-sm text-label-sm text-on-surface-variant"
                  >
                    Postal code
                  </label>
                  <input
                    id="postalCode"
                    type="text"
                    value={form.postalCode}
                    onChange={update("postalCode")}
                    className="input-border-only"
                  />
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-8 border-b border-primary pb-2 flex justify-between items-end">
              <h2 className="font-display text-headline-sm text-primary">Payment</h2>
              <span className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">lock</span> All
                transactions are secure
              </span>
            </div>
            <div className="p-6 border border-outline bg-surface-container-low">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-[#E2136E] rounded-full flex items-center justify-center text-white font-display text-headline-sm">
                  bK
                </div>
                <div>
                  <p className="font-display text-body-md text-primary">bKash Payment</p>
                  {bkashConfig.enabled ? (
                    <p className="font-body text-body-sm text-on-surface-variant">
                      You will be redirected to bKash to complete payment.
                    </p>
                  ) : (
                    <p className="font-body text-body-sm text-on-surface-variant">
                      bKash payment is not available right now.
                    </p>
                  )}
                </div>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">
                Total payable amount: <strong>{Number(total).toFixed(2)} tk</strong>
              </p>
              {!bkashConfig.enabled && (
                <p className="mt-4 font-body text-body-sm text-on-surface-variant">
                  Please contact us on WhatsApp to complete your order.
                </p>
              )}
              {bkashConfig.enabled && bkashConfig.message && (
                <p className="mt-4 font-body text-body-sm text-on-surface-variant">
                  {bkashConfig.message}
                </p>
              )}
            </div>
          </section>

          <div className="pt-8 flex flex-col sm:flex-row-reverse justify-between items-center gap-6 border-t border-primary">
            {bkashConfig.enabled ? (
              <button
                onClick={handleCompleteOrder}
                disabled={processing || items.length === 0}
                className="w-full sm:w-auto bg-secondary hover:bg-secondary-container hover:text-on-secondary-container text-on-secondary font-label-lg text-label-lg uppercase px-12 py-4 rounded-none transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? "Redirecting to bKash..." : "Complete Order"}
              </button>
            ) : (
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto bg-[#25D366] hover:bg-[#128C7E] text-white font-label-lg text-label-lg uppercase px-12 py-4 rounded-none transition-colors duration-300 text-center"
              >
                Complete Order via WhatsApp
              </a>
            )}
            <Link
              to="/cart"
              className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
            >
              Return to cart
            </Link>
          </div>
        </div>

        <aside className="md:col-span-5 bg-surface-container-low p-8 border border-outline">
          <h2 className="font-display text-headline-sm text-primary mb-6">Order Summary</h2>

          {items.length === 0 ? (
            <div className="space-y-4">
              <p className="font-body text-body-md text-on-surface-variant">
                Your cart is currently empty. Add works from the collection to see a summary here.
              </p>
              <Link to="/products" className="btn-outline w-full block text-center">
                Browse Collection
              </Link>
            </div>
          ) : (
            <>
              <ul className="space-y-4 mb-6">
                {items.map((item) => (
                  <li key={item.product_id} className="flex gap-4">
                    <div className="relative shrink-0 w-20 h-20 border border-outline bg-surface overflow-hidden">
                      <img
                        src={item.image_url || PLACEHOLDER_IMAGE}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute -top-2 -right-2 bg-secondary text-on-secondary text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-display text-body-md text-primary">{item.name}</p>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {Number(item.price).toFixed(2)} tk × {item.quantity}
                      </p>
                    </div>
                    <p className="font-body text-body-md text-primary">
                      {Number(item.line_total).toFixed(2)} tk
                    </p>
                  </li>
                ))}
              </ul>
              <div className="border-t border-outline pt-4 flex justify-between items-center">
                <span className="font-display text-headline-sm text-primary">Total</span>
                <span className="font-display text-headline-sm text-primary">
                  {Number(total).toFixed(2)} tk
                </span>
              </div>
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
