import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { request } from "../api";

const PLACEHOLDER_IMAGE = "https://placehold.co/1200x800?text=Product";

export default function AdminDashboardPage() {
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([request("/products"), request("/users")])
      .then(([productsData, usersData]) => {
        setProducts(productsData);
        setUsers(usersData);
      })
      .catch(() => {
        setProducts([]);
        setUsers([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const recentUsers = users.slice(-4).reverse();

  return (
    <div className="space-y-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        <div className="lg:col-span-12 mb-8">
          <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-primary">
            Studio Overview
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-2">
            Current operational status and recent activity.
          </p>
        </div>

        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-0 border-t border-b border-l border-primary">
          {[
            { label: "Active Listings", value: products.length, icon: "view_in_ar" },
            { label: "Studio Members", value: users.length, icon: "group" },
            { label: "Pending Prints", value: "—", icon: "3d_rotation" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="p-6 border-r border-primary bg-surface/80 backdrop-blur-sm hover:bg-surface-container-low transition-colors"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
                  {stat.label}
                </span>
                <span className="material-symbols-outlined text-secondary text-sm">{stat.icon}</span>
              </div>
              <div className="font-display text-headline-md text-primary tracking-tight">
                {loading ? "..." : stat.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        <div className="lg:col-span-12 flex justify-between items-end mb-6 border-b border-primary pb-2">
          <h2 className="font-display text-headline-sm text-primary">Recent Members</h2>
          <Link
            to="/admin/customers"
            className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors flex items-center"
          >
            VIEW ALL{" "}
            <span className="material-symbols-outlined text-[16px] ml-1">arrow_forward</span>
          </Link>
        </div>
        <div className="lg:col-span-12 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
                <th className="py-4 px-4 font-normal">ID</th>
                <th className="py-4 px-4 font-normal">Name</th>
                <th className="py-4 px-4 font-normal">Email</th>
                <th className="py-4 px-4 font-normal">Role</th>
              </tr>
            </thead>
            <tbody className="font-body text-body-md">
              {recentUsers.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-outline-variant hover:bg-surface-container-low transition-colors"
                >
                  <td className="py-4 px-4 font-label-lg text-primary">#{user.id}</td>
                  <td className="py-4 px-4">{user.name}</td>
                  <td className="py-4 px-4 text-on-surface-variant text-sm">{user.email}</td>
                  <td className="py-4 px-4">
                    <span
                      className={
                        "inline-flex items-center px-2 py-1 border text-[10px] uppercase tracking-wider " +
                        (user.role === "admin"
                          ? "border-secondary text-secondary"
                          : "border-outline text-outline")
                      }
                    >
                      {user.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        <div className="lg:col-span-12 flex justify-between items-end mb-6 border-b border-primary pb-2">
          <h2 className="font-display text-headline-sm text-primary">Inventory Preview</h2>
          <Link
            to="/admin/inventory"
            className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary transition-colors flex items-center"
          >
            MANAGE{" "}
            <span className="material-symbols-outlined text-[16px] ml-1">arrow_forward</span>
          </Link>
        </div>
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.slice(0, 3).map((product) => (
            <article key={product.id} className="border border-outline bg-surface">
              <div className="h-64 relative overflow-hidden bg-surface-container-low border-b border-outline">
                <img
                  src={product.image_url || PLACEHOLDER_IMAGE}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6">
                <h3 className="font-display text-headline-sm text-primary mb-2">{product.name}</h3>
                <p className="font-label-sm text-label-sm text-on-surface-variant tracking-widest">
                  ${Number(product.price).toFixed(2)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
