import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { request } from "../api";

const PLACEHOLDER_IMAGE = "https://placehold.co/1200x800?text=Product";

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    request(`/products/${id}`)
      .then((data) => setProduct(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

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

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              type="button"
              className="btn-primary"
            >
              Add to Cart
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
