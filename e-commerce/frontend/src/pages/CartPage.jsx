import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

const PLACEHOLDER_IMAGE = "https://placehold.co/200x200?text=Product";

export default function CartPage({ session }) {
  const { items, total, loading, error, updateQuantity, removeFromCart, clearCartError } = useCart();

  if (!session) {
    return (
      <main className="container-brand py-24 text-center">
        <h1 className="font-display text-headline-lg text-primary mb-4">Shopping Bag</h1>
        <p className="font-body text-body-md text-on-surface-variant mb-8">
          Please log in to view your bag.
        </p>
        <Link to="/login" className="btn-primary">
          Log In
        </Link>
      </main>
    );
  }

  return (
    <main className="container-brand py-12 md:py-16">
      <h1 className="font-display text-headline-lg text-primary mb-8">Shopping Bag</h1>

      {error && (
        <div className="mb-6 p-4 border border-red-500 bg-red-50 text-red-700 font-body text-body-md flex justify-between items-center">
          <span>{error}</span>
          <button onClick={clearCartError} aria-label="Dismiss error">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      )}

      {loading ? (
        <p className="font-body text-body-md text-on-surface-variant">Loading your bag...</p>
      ) : items.length === 0 ? (
        <div className="max-w-xl">
          <p className="font-body text-body-md text-on-surface-variant mb-8">
            Your bag is currently empty.
          </p>
          <Link to="/products" className="btn-primary">
            Continue Browsing
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
          <section className="lg:col-span-8 space-y-6">
            {items.map((item) => (
              <article
                key={item.product_id}
                className="flex gap-6 p-6 border border-outline bg-surface-container-low"
              >
                <Link to={`/products/${item.product_id}`} className="shrink-0">
                  <div className="w-24 h-24 md:w-32 md:h-32 border border-outline bg-surface overflow-hidden">
                    <img
                      src={item.image_url || PLACEHOLDER_IMAGE}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <Link
                      to={`/products/${item.product_id}`}
                      className="font-display text-headline-sm text-primary hover:text-secondary transition-colors"
                    >
                      {item.name}
                    </Link>
                    <p className="font-body text-body-md text-primary mt-1">
                      {Number(item.price).toFixed(2)} tk
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 mt-4">
                    <div className="flex items-center border border-outline">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.product_id, Math.max(1, item.quantity - 1)).catch(() => {})
                        }
                        className="px-3 py-2 text-on-surface-variant hover:bg-surface-container-low transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <span className="material-symbols-outlined text-[16px]">remove</span>
                      </button>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateQuantity(
                            item.product_id,
                            Math.max(1, parseInt(e.target.value, 10) || 1)
                          ).catch(() => {})
                        }
                        className="w-12 text-center font-body text-body-md bg-transparent border-x border-outline py-2 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product_id, item.quantity + 1).catch(() => {})}
                        className="px-3 py-2 text-on-surface-variant hover:bg-surface-container-low transition-colors"
                        aria-label="Increase quantity"
                      >
                        <span className="material-symbols-outlined text-[16px]">add</span>
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="font-body text-body-md text-primary">
                        {Number(item.line_total).toFixed(2)} tk
                      </p>
                    </div>

                    <button
                      onClick={() => removeFromCart(item.product_id).catch(() => {})}
                      className="font-label-sm text-label-sm text-on-surface-variant hover:text-red-600 transition-colors uppercase tracking-widest"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>

          <aside className="lg:col-span-4 p-8 border border-outline bg-surface-container-low sticky top-32">
            <h2 className="font-display text-headline-sm text-primary mb-6">Order Summary</h2>
            <div className="flex justify-between items-center border-b border-outline pb-4 mb-4">
              <span className="font-body text-body-md text-on-surface-variant">Subtotal</span>
              <span className="font-body text-body-md text-primary">{Number(total).toFixed(2)} tk</span>
            </div>
            <div className="flex justify-between items-center mb-8">
              <span className="font-display text-headline-sm text-primary">Total</span>
              <span className="font-display text-headline-sm text-primary">
                {Number(total).toFixed(2)} tk
              </span>
            </div>
            <Link to="/checkout" className="btn-primary w-full block text-center mb-4">
              Proceed to Checkout
            </Link>
            <Link
              to="/products"
              className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors uppercase tracking-widest"
            >
              Continue Browsing
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
