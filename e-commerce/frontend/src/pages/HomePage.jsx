import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { request } from "../api";

const PLACEHOLDER_IMAGE = "https://placehold.co/1200x800?text=Product";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({ products: 0, users: 0 });

  useEffect(() => {
    request("/products")
      .then((data) => {
        setProducts(data.slice(0, 3));
      })
      .catch(() => setProducts([]));

    Promise.all([request("/products"), request("/users")])
      .then(([products, users]) => {
        setStats({ products: products.length, users: users.length });
      })
      .catch(() => setStats({ products: 0, users: 0 }));
  }, []);

  return (
    <main className="flex-grow w-full">
      {/* Hero */}
      <section className="relative w-full h-[870px] min-h-[600px] flex items-center justify-center overflow-hidden border-b border-outline">
        <div className="absolute inset-0 z-0">
          <img
            src={products[0]?.image_url || PLACEHOLDER_IMAGE}
            alt="Hero"
            className="w-full h-full object-cover object-center"
          />
        </div>
        <div className="relative z-10 w-full container-aethera grid grid-cols-4 md:grid-cols-12 gap-gutter">
          <div className="col-span-4 md:col-start-7 md:col-span-6 bg-background/80 backdrop-blur-sm p-8 border border-outline">
            <h1 className="font-display text-display-lg text-primary mb-6">
              Structural Form, Made by Hand.
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant mb-8 max-w-md">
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
      <section className="py-24 border-b border-outline overflow-hidden">
        <div className="container-aethera mb-12 flex justify-between items-end">
          <h2 className="font-display text-headline-lg text-primary">Featured Works</h2>
          <Link
            to="/products"
            className="font-label-lg text-label-lg text-primary border-b border-primary hover:text-secondary transition-colors"
          >
            View All
          </Link>
        </div>
        <div className="w-full overflow-x-auto no-scrollbar pl-margin-mobile md:pl-margin-desktop pr-margin-desktop pb-8">
          <div className="flex gap-gutter w-max">
            {products.map((product) => (
              <Link
                key={product.id}
                to={`/products/${product.id}`}
                className="w-[300px] md:w-[450px] border border-outline bg-surface shrink-0 group cursor-pointer relative block"
              >
                <article>
                  <div className="h-[400px] md:h-[500px] relative overflow-hidden bg-surface-container-low border-b border-outline">
                    <img
                      src={product.image_url || PLACEHOLDER_IMAGE}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="font-display text-headline-sm text-primary mb-2">
                      {product.name}
                    </h3>
                    <p className="font-label-sm text-label-sm text-on-surface-variant tracking-widest">
                      ${Number(product.price).toFixed(2)}
                    </p>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Brand Story */}
      <section className="py-24 container-aethera grid grid-cols-4 md:grid-cols-12 gap-gutter items-center">
        <div className="col-span-4 md:col-start-2 md:col-span-4 mb-12 md:mb-0">
          <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-4 block">
            The Process
          </span>
          <h2 className="font-display text-headline-lg text-primary mb-6">Engineered Beauty.</h2>
          <p className="font-body text-body-md text-on-surface-variant mb-6">
            We approach design through the lens of structural engineering. By utilizing advanced 3D
            printing technologies, we create forms that would be impossible through traditional
            manufacturing methods.
          </p>
          <p className="font-body text-body-md text-on-surface-variant mb-8">
            Each piece is grown layer by layer in a bed of nylon powder, resulting in a distinct,
            matte texture that feels more like natural stone than digital plastic.
          </p>
          <Link to="/studio" className="btn-outline">
            Read Manifesto
          </Link>
        </div>
        <div className="col-span-4 md:col-start-7 md:col-span-6 relative">
          <div className="w-full aspect-square border border-outline bg-surface-container-low overflow-hidden">
            <img
              src={products[1]?.image_url || PLACEHOLDER_IMAGE}
              alt="Process"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute bottom-12 -left-12 bg-background p-4 border border-outline hidden md:block">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-px bg-primary"></span>
              <span className="font-label-sm text-label-sm uppercase tracking-widest">
                Fig 01. Sintered Nylon Surface
              </span>
            </div>
            <p className="font-label-sm text-label-sm text-on-surface-variant max-w-[200px]">
              Layer resolution: 0.1mm. Fused deposition in an inert atmosphere.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 border-t border-outline bg-surface-container-low">
        <div className="container-aethera grid grid-cols-1 md:grid-cols-3 gap-0 border-t border-b border-l border-primary">
          {[
            { label: "Works Available", value: stats.products },
            { label: "Studio Members", value: stats.users },
            { label: "Materials", value: "4" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-6 border-r border-primary bg-surface/80 backdrop-blur-sm"
            >
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest block mb-4">
                {stat.label}
              </span>
              <div className="font-display text-headline-md text-primary tracking-tight">
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
