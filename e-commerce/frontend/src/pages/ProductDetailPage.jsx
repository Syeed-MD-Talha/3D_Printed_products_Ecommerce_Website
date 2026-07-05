import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { request } from "../api";
import { useCart } from "../context/CartContext";

const PLACEHOLDER_IMAGE = "https://placehold.co/1200x800?text=Product";

export default function ProductDetailPage({ session }) {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    setNotice("");
    setQuantity(1);
    request(`/products/${id}`)
      .then((data) => setProduct(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    setNotice("");
    setError("");
    if (!session) {
      setError("Please log in to add items to your bag.");
      return;
    }
    if (!product) return;

    setAdding(true);
    try {
      await addToCart(product, quantity);
      setNotice(`Added ${quantity} × ${product.name} to your bag.`);
    } catch (err) {
      setError(err.message || "Failed to add item to bag.");
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <main className="container-aethera py-24">
        <p className="font-body text-body-md text-on-surface-variant">Loading product...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="container-aethera py-24 text-center">
        <h1 className="font-display text-headline-lg text-primary mb-4">Product Not Found</h1>
        <p className="font-body text-body-md text-on-surface-variant mb-8">
          {error || "The product you are looking for does not exist."}
        </p>
        <Link to="/products" className="btn-outline">
          Back to Collection
        </Link>
      </main>
    );
  }

  return (
    <main className="container-aethera py-12 md:py-16">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors uppercase tracking-widest mb-8"
      >
        <span className="material-symbols-outlined text-[16px]">arrow_back</span>
        Back to Collection
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter lg:gap-16">
        <div className="aspect-square border border-outline bg-surface-container-low overflow-hidden">
          <img
            src={product.image_url || PLACEHOLDER_IMAGE}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-center">
          <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-4 block">
            Limited Edition
          </span>
          <h1 className="font-display text-headline-lg text-primary mb-4">
            {product.name}
          </h1>
          <p className="font-body text-body-lg text-primary mb-8">
            ${Number(product.price).toFixed(2)}
          </p>

          <div className="border-t border-outline pt-6 mb-8">
            <h2 className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest mb-3">
              Description
            </h2>
            <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
              {product.description || "No description available."}
            </p>
          </div>

          {notice && (
            <div className="mb-4 p-4 border border-secondary bg-surface-container-low text-secondary font-body text-body-md">
              {notice}
            </div>
          )}

          {!notice && error && (
            <div className="mb-4 p-4 border border-red-500 bg-red-50 text-red-700 font-body text-body-md">
              {error}
              {!session && (
                <span className="ml-2">
                  <Link to="/login" className="underline hover:text-primary">
                    Log in
                  </Link>
                </span>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="flex items-center border border-outline">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-4 py-3 text-on-surface-variant hover:bg-surface-container-low transition-colors"
                aria-label="Decrease quantity"
              >
                <span className="material-symbols-outlined text-[16px]">remove</span>
              </button>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-16 text-center font-body text-body-md bg-transparent border-x border-outline py-3 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="px-4 py-3 text-on-surface-variant hover:bg-surface-container-low transition-colors"
                aria-label="Increase quantity"
              >
                <span className="material-symbols-outlined text-[16px]">add</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={adding}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {adding ? "Adding..." : "Add to Cart"}
            </button>
            <Link to="/products" className="btn-outline">
              Continue Browsing
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
