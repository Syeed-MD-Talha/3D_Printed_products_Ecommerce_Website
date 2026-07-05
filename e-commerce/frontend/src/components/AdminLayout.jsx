import { Link, useLocation, useNavigate } from "react-router-dom";

const adminLinks = [
  ["/admin", "Overview", "dashboard"],
  ["/admin/orders", "Orders", "receipt_long"],
  ["/admin/inventory", "Inventory", "inventory_2"],
  ["/admin/customers", "Customers", "group"],
];

export default function AdminLayout({ children, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/");
  };

  return (
    <div className="min-h-screen flex antialiased bg-drafting-grid">
      <aside className="hidden md:flex flex-col h-screen py-margin-desktop gap-gutter bg-background border-r border-primary w-64 sticky top-0 z-40">
        <div className="px-gutter mb-8">
          <Link
            to="/"
            className="font-display text-headline-sm text-primary tracking-tighter uppercase"
          >
            3D Craft BD ADMIN
          </Link>
        </div>
        <div className="px-gutter mb-4">
          <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
            Dashboard
          </span>
        </div>
        <nav className="flex-1 flex flex-col gap-2">
          {adminLinks.map(([to, label, icon]) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={
                  "flex items-center px-gutter py-2 transition-all " +
                  (active
                    ? "text-primary font-bold border-l-2 border-secondary bg-surface-container-low translate-x-1"
                    : "text-on-surface-variant hover:bg-surface-container-low")
                }
              >
                <span
                  className="material-symbols-outlined mr-4"
                  style={{ fontVariationSettings: active ? "'FILL' 1" : "'FILL' 0" }}
                >
                  {icon}
                </span>
                <span className="font-label-lg text-label-lg">{label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="px-gutter mt-auto pt-8 border-t border-primary">
          <Link
            to="/admin/settings"
            className={
              "flex items-center py-2 transition-colors duration-300 " +
              (location.pathname === "/admin/settings"
                ? "text-primary font-bold"
                : "text-on-surface-variant hover:text-primary")
            }
          >
            <span className="material-symbols-outlined mr-4">settings</span>
            <span className="font-label-lg text-label-lg">Settings</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center py-2 mt-2 text-on-surface-variant hover:text-primary transition-colors duration-300"
          >
            <span className="material-symbols-outlined mr-4">logout</span>
            <span className="font-label-lg text-label-lg">Sign Out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-h-screen w-full max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-margin-desktop">
        <header className="md:hidden flex justify-between items-center w-full mb-8 border-b border-primary pb-4">
          <span className="font-display text-headline-sm text-primary tracking-tighter uppercase">
            3D Craft BD ADMIN
          </span>
          <button className="text-primary">
            <span className="material-symbols-outlined">menu</span>
          </button>
        </header>
        {children}
      </main>
    </div>
  );
}
