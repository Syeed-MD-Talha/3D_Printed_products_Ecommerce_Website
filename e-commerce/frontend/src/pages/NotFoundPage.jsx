import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="container-aethera py-24 text-center">
      <h1 className="font-display text-display-lg text-primary mb-4">404</h1>
      <p className="font-body text-body-lg text-on-surface-variant mb-8">
        This page could not be found in the archive.
      </p>
      <Link to="/" className="btn-outline">
        Return Home
      </Link>
    </main>
  );
}
