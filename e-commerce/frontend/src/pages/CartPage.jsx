import { Link } from "react-router-dom";

export default function CartPage() {
  return (
    <main className="container-aethera py-24">
      <h1 className="font-display text-headline-lg text-primary mb-6">Shopping Bag</h1>
      <p className="font-body text-body-md text-on-surface-variant mb-8">
        Your bag is currently empty.
      </p>
      <Link to="/products" className="btn-primary">
        Continue Browsing
      </Link>
    </main>
  );
}
