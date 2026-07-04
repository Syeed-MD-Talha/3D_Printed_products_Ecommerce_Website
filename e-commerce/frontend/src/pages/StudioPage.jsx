import { Link } from "react-router-dom";

export default function StudioPage() {
  return (
    <main className="container-aethera py-24">
      <span className="font-label-sm text-label-sm text-secondary uppercase tracking-widest mb-4 block">
        The Process
      </span>
      <h1 className="font-display text-headline-lg text-primary mb-6">Engineered Beauty.</h1>
      <p className="font-body text-body-lg text-on-surface-variant max-w-2xl mb-8">
        We approach design through the lens of structural engineering. By utilizing advanced 3D
        printing technologies, we create forms that would be impossible through traditional
        manufacturing methods.
      </p>
      <Link to="/products" className="btn-primary">
        Browse Collection
      </Link>
    </main>
  );
}
