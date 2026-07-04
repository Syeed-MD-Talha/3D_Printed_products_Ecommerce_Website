import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { request } from "../api";

const PLACEHOLDER_IMAGE = "https://placehold.co/600x800?text=Product";

const filters = [
  ["all", "All Works", "texture"],
  ["nylon", "Sintered Nylon", "layers"],
  ["stone", "Stone Composite", "grid_view"],
  ["metal", "Metal Lattice", "auto_awesome"],
  ["glass", "Recycled Glass", "biotech"],
];

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    setLoading(true);
    request("/products")
      .then((data) => setProducts(data))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = products.filter((p) => {
    if (activeFilter === "all") return true;
    const desc = (p.description || "").toLowerCase();
    return desc.includes(activeFilter);
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    return a.id - b.id;
  });

  return (
    <main className="container-aethera py-12 flex flex-col md:flex-row gap-gutter">
      {/* Filters */}
      <aside className="w-full md:w-64 flex-shrink-0 mb-8 md:mb-0">
        <div className="sticky top-32">
          <h2 className="font-display text-headline-sm text-primary mb-2">Filters</h2>
          <p className="font-body text-body-md text-on-surface-variant mb-6 border-b border-outline pb-4">
            Refine by Material
          </p>
          <nav className="flex flex-col gap-4">
            {filters.map(([key, label, icon]) => {
              const active = activeFilter === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveFilter(key)}
                  className={
                    "flex items-center gap-3 text-left font-label-lg text-label-lg pl-4 py-2 border-l-2 transition-all " +
                    (active
                      ? "text-primary font-bold border-secondary bg-surface-container-low"
                      : "text-on-surface-variant hover:bg-surface-container-low border-transparent")
                  }
                >
                  <span className="material-symbols-outlined text-sm">{icon}</span>
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Product Canvas */}
      <section className="flex-1">
        <div className="flex justify-between items-end mb-8 border-b border-outline pb-4">
          <h1 className="font-display text-headline-lg text-primary">Collection</h1>
          <div className="relative">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="appearance-none bg-transparent font-label-sm text-label-sm border-b border-primary py-1 pr-6 focus:outline-none cursor-pointer uppercase tracking-widest text-primary"
            >
              <option value="newest">Sort by: Newest</option>
              <option value="price-asc">Sort by: Price (Low to High)</option>
              <option value="price-desc">Sort by: Price (High to Low)</option>
            </select>
            <span className="material-symbols-outlined absolute right-0 top-1 pointer-events-none text-sm">
              expand_more
            </span>
          </div>
        </div>

        {loading ? (
          <p className="font-body text-body-md text-on-surface-variant">Loading collection...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sorted.map((product) => (
              <Link key={product.id} to={`/products/${product.id}`} className="group cursor-pointer block">
                <article>
                  <div className="relative aspect-[3/4] mb-4 border border-outline bg-surface-container-low overflow-hidden">
                    <img
                      src={product.image_url || PLACEHOLDER_IMAGE}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-display text-headline-sm text-primary mb-1 group-hover:text-secondary transition-colors">
                        {product.name}
                      </h3>
                      <p className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
                        {product.description || "Limited Edition"}
                      </p>
                    </div>
                    <p className="font-body text-body-md text-primary">
                      ${Number(product.price).toFixed(2)}
                    </p>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
