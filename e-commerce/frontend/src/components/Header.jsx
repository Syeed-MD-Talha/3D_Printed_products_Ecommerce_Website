import { Link, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";

const navLinks = [
  ["/", "Gallery"],
  ["/products", "Materials"],
  ["/studio", "Studio"],
  ["/archive", "Archive"],
];

export default function Header({ session, onLogout }) {
  const location = useLocation();
  const { count } = useCart();

  return (
    <header className="w-full sticky top-0 z-50 bg-background border-b border-primary">
      <nav className="container-aethera flex justify-between items-center py-6">
        <Link
          to="/"
          className="font-display text-headline-md tracking-tighter text-primary uppercase"
        >
          AETHERA
        </Link>

        <div className="hidden md:flex gap-gutter items-center">
          {navLinks.map(([to, label]) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={
                  "font-label-lg text-label-lg pb-1 transition-colors duration-300 " +
                  (active
                    ? "text-primary border-b border-primary"
                    : "text-on-surface-variant hover:text-primary")
                }
              >
                {label}
              </Link>
            );
          })}
          {session && session.role !== "admin" && (
            <Link
              to="/orders"
              className={
                "font-label-lg text-label-lg pb-1 transition-colors duration-300 " +
                (location.pathname === "/orders"
                  ? "text-primary border-b border-primary"
                  : "text-on-surface-variant hover:text-primary")
              }
            >
              Orders
            </Link>
          )}
          {session?.role === "admin" && (
            <Link
              to="/admin"
              className={
                "font-label-lg text-label-lg pb-1 transition-colors duration-300 " +
                (location.pathname.startsWith("/admin")
                  ? "text-secondary border-b border-secondary"
                  : "text-secondary hover:text-primary")
              }
            >
              Admin
            </Link>
          )}
        </div>

        <div className="flex gap-4 items-center text-primary">
          <Link to="/cart" className="hover:text-secondary transition-colors relative">
            <span className="material-symbols-outlined">shopping_bag</span>
            {count > 0 && (
              <span className="absolute -top-2 -right-2 bg-secondary text-on-secondary text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
          {session?.role === "admin" && (
            <Link
              to="/admin"
              className="font-label-sm text-label-sm text-secondary uppercase tracking-widest hover:text-primary transition-colors md:hidden"
            >
              Admin
            </Link>
          )}
          {session ? (
            <div className="flex items-center gap-3">
              <Link
                to={session.role === "admin" ? "/admin" : "/account"}
                className="hover:text-secondary transition-colors"
              >
                <span className="material-symbols-outlined">person</span>
              </Link>
              <button
                onClick={onLogout}
                className="font-label-sm text-label-sm uppercase tracking-widest hover:text-secondary transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <Link to="/login" className="hover:text-secondary transition-colors">
              <span className="material-symbols-outlined">person</span>
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
