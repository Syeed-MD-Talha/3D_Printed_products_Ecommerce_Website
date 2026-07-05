import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { request } from "../api";

const PLACEHOLDER_IMAGE = "https://placehold.co/120x120?text=Product";

export default function OrdersPage({ session }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    request("/orders")
      .then((data) => setOrders(data || []))
      .catch((err) => setError(err.message || "Failed to load orders."))
      .finally(() => setLoading(false));
  }, []);

  if (!session) {
    return (
      <main className="container-brand py-24 text-center">
        <h1 className="font-display text-headline-lg text-primary mb-4">Order History</h1>
        <p className="font-body text-body-md text-on-surface-variant mb-8">
          Please log in to view your orders.
        </p>
        <Link to="/login" className="btn-primary">
          Log In
        </Link>
      </main>
    );
  }

  return (
    <main className="container-brand py-12 md:py-16">
      <h1 className="font-display text-headline-lg text-primary mb-8">Order History</h1>

      {loading ? (
        <p className="font-body text-body-md text-on-surface-variant">Loading orders...</p>
      ) : error ? (
        <p className="font-body text-body-md text-error">{error}</p>
      ) : orders.length === 0 ? (
        <div className="max-w-xl">
          <p className="font-body text-body-md text-on-surface-variant mb-8">
            You haven't placed any orders yet.
          </p>
          <Link to="/products" className="btn-primary">
            Browse Collection
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {orders.map((order) => (
            <article
              key={order.id}
              className="border border-outline bg-surface-container-low p-6 md:p-8"
            >
              <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4 mb-6 border-b border-outline pb-4">
                <div>
                  <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-1">
                    Order #{order.id}
                  </p>
                  <p className="font-body text-body-md text-primary">
                    {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="text-left md:text-right">
                  <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-1">
                    Status
                  </p>
                  <span
                    className={`font-body text-body-md uppercase ${
                      order.status === "completed"
                        ? "text-secondary"
                        : "text-on-surface-variant"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>

              <ul className="space-y-4 mb-6">
                {order.items.map((item) => (
                  <li key={item.product_id} className="flex gap-4">
                    <Link to={`/products/${item.product_id}`} className="shrink-0">
                      <div className="w-16 h-16 md:w-20 md:h-20 border border-outline bg-surface overflow-hidden">
                        <img
                          src={item.image_url || PLACEHOLDER_IMAGE}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </Link>
                    <div className="flex-1">
                      <Link
                        to={`/products/${item.product_id}`}
                        className="font-display text-body-md text-primary hover:text-secondary transition-colors"
                      >
                        {item.name}
                      </Link>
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

              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-t border-outline pt-4">
                <div>
                  {order.trx_id && (
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Transaction ID: <span className="text-primary">{order.trx_id}</span>
                    </p>
                  )}
                </div>
                <p className="font-display text-headline-sm text-primary">
                  Total: {Number(order.total).toFixed(2)} tk
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
