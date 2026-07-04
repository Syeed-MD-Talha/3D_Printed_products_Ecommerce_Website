import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="w-full bg-background border-t border-primary mt-auto">
      <div className="container-aethera flex flex-col md:flex-row justify-between items-center py-12 gap-gutter">
        <Link
          to="/"
          className="font-label-lg text-label-lg font-bold tracking-widest text-primary uppercase"
        >
          AETHERA
        </Link>
        <nav className="flex gap-6 flex-wrap justify-center">
          {["Terms", "Sustainability", "Technical Data", "Contact"].map((label) => (
            <span
              key={label}
              className="font-label-sm text-label-sm text-on-surface-variant hover:text-secondary transition-colors cursor-pointer uppercase tracking-widest"
            >
              {label}
            </span>
          ))}
        </nav>
        <p className="font-label-sm text-label-sm text-on-surface-variant tracking-widest">
          © 2024 AETHERA ARCHITECTURAL. ALL RIGHTS RESERVED.
        </p>
      </div>
    </footer>
  );
}
