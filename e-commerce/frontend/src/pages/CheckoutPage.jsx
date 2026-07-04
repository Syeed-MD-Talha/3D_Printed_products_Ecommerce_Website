import { useState } from "react";

export default function CheckoutPage() {
  const [form, setForm] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    apartment: "",
    city: "",
    postalCode: "",
  });

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <main className="container-aethera py-12 md:py-24">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter items-start">
        <div className="md:col-span-7 space-y-16">
          <section>
            <div className="flex justify-between items-end mb-8 border-b border-primary pb-2">
              <h2 className="font-display text-headline-sm text-primary">Contact Information</h2>
              <span className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer">
                Log in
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
                <select id="country" className="input-border-only appearance-none cursor-pointer">
                  <option>United States</option>
                  <option>United Kingdom</option>
                  <option>European Union</option>
                </select>
                <span className="material-symbols-outlined absolute right-0 bottom-2 text-outline pointer-events-none">
                  expand_more
                </span>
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
            <div className="p-6 border border-outline bg-surface-container-low text-center">
              <p className="font-body text-body-md text-on-surface-variant">
                Payment integration placeholder.
              </p>
            </div>
          </section>

          <div className="pt-8 flex flex-col sm:flex-row-reverse justify-between items-center gap-6 border-t border-primary">
            <button className="w-full sm:w-auto bg-secondary hover:bg-secondary-container hover:text-on-secondary-container text-on-secondary font-label-lg text-label-lg uppercase px-12 py-4 rounded-none transition-colors duration-300">
              Complete Order
            </button>
            <span className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors cursor-pointer">
              Return to cart
            </span>
          </div>
        </div>

        <aside className="md:col-span-5 bg-surface-container-low p-8 border border-outline">
          <h2 className="font-display text-headline-sm text-primary mb-6">Order Summary</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Your cart is currently empty. Add works from the collection to see a summary here.
          </p>
        </aside>
      </div>
    </main>
  );
}
