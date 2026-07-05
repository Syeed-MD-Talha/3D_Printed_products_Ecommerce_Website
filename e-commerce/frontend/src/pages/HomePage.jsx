import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { request } from "../api";
import StarRating from "../components/StarRating";

const PLACEHOLDER_IMAGE = "https://placehold.co/1200x800?text=Product";

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    request("/products/featured")
      .then((data) => setFeatured(data))
      .catch(() => setFeatured([]))
      .finally(() => setLoading(false));
  }, []);

  const [coverError, setCoverError] = useState(false);
  const heroFallback = featured[0]?.image_url || PLACEHOLDER_IMAGE;

  return (
    <main className="flex-grow w-full">
      {/* Hero */}
      <section className="relative w-full h-[70vh] min-h-[560px] max-h-[800px] flex items-center justify-center overflow-hidden border-b border-outline">
        <div className="absolute inset-0 z-0">
          <img
            src={coverError ? heroFallback : "/cover.png"}
            alt="3D Craft BD cover"
            onError={() => setCoverError(true)}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/60 to-transparent" />
        </div>
        <div className="relative z-10 w-full container-brand">
          <div className="max-w-xl bg-background/85 backdrop-blur-sm p-8 md:p-10 border border-outline">
            <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-4 block">
              3D Craft BD
            </span>
            <h1 className="font-display text-headline-lg md:text-display-lg text-primary mb-6">
              Structural Form, Made by Hand.
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant mb-8">
              Exploring the intersection of algorithmic generation and physical materiality
              through limited edition, functional art objects.
            </p>
            <Link to="/products" className="btn-primary">
              Explore Collection
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 md:py-24 border-b border-outline bg-surface">
        <div className="container-brand">
          <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 mb-12">
            <div>
              <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-2 block">
                Top Rated
              </span>
              <h2 className="font-display text-headline-lg text-primary">Featured Works</h2>
            </div>
            <Link
              to="/products"
              className="font-label-lg text-label-lg text-primary border-b border-primary hover:text-secondary transition-colors self-start md:self-auto"
            >
              View All
            </Link>
          </div>

          {loading ? (
            <p className="font-body text-body-md text-on-surface-variant">Loading featured works...</p>
          ) : featured.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant">
              No featured works yet.{" "}
              <Link to="/products" className="text-secondary underline hover:text-primary">
                Browse the collection
              </Link>
              .
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
              {featured.slice(0, 6).map((product) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className="group block border border-outline bg-surface-container-low hover:bg-surface transition-colors"
                >
                  <article>
                    <div className="aspect-[3/2] relative overflow-hidden bg-surface-container-low border-b border-outline">
                      <img
                        src={product.image_url || PLACEHOLDER_IMAGE}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h3 className="font-display text-headline-sm text-primary group-hover:text-secondary transition-colors leading-tight">
                          {product.name}
                        </h3>
                        <p className="font-body text-body-md text-primary shrink-0 whitespace-nowrap pl-2">
                          {Number(product.price).toFixed(2)} tk
                        </p>
                      </div>
                      <p className="font-body text-body-md text-on-surface-variant line-clamp-2 mb-3">
                        {product.description || "No description available."}
                      </p>
                      <div className="flex items-center gap-2">
                        <StarRating rating={Math.round(product.average_rating)} size="sm" />
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          {product.average_rating.toFixed(1)} ({product.review_count})
                        </span>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Brand Story */}
      <section className="py-20 md:py-24 container-brand grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 items-center">
        <div className="order-2 md:order-1">
          <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-4 block">
            The Process
          </span>
          <h2 className="font-display text-headline-lg text-primary mb-6">Engineered Beauty.</h2>
          <p className="font-body text-body-md text-on-surface-variant mb-6 leading-relaxed">
            We approach design through the lens of structural engineering. By utilizing advanced 3D
            printing technologies, we create forms that would be impossible through traditional
            manufacturing methods.
          </p>
          <p className="font-body text-body-md text-on-surface-variant mb-8 leading-relaxed">
            Each piece is grown layer by layer in a bed of nylon powder, resulting in a distinct,
            matte texture that feels more like natural stone than digital plastic.
          </p>
          <Link to="/products" className="btn-outline">
            Browse Products
          </Link>
        </div>
        <div className="order-1 md:order-2 relative">
          <div className="w-full aspect-[4/3] border border-outline bg-surface-container-low overflow-hidden">
            <img
              src={featured[1]?.image_url || PLACEHOLDER_IMAGE}
              alt="Process"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -left-6 md:bottom-8 md:-left-8 bg-background p-5 border border-outline max-w-[260px]">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-px bg-primary"></span>
              <span className="font-label-sm text-label-sm uppercase tracking-widest">
                Sintered Nylon
              </span>
            </div>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              Layer resolution: 0.1mm. Fused deposition in an inert atmosphere.
            </p>
          </div>
        </div>
      </section>

    </main>
  );
}
