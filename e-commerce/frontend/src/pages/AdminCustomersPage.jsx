import { useEffect, useState } from "react";
import { request } from "../api";

export default function AdminCustomersPage({ session, setNotice, setError }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = () => {
    setLoading(true);
    request("/users")
      .then((data) => setUsers(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const removeUser = async (id) => {
    setError("");
    setNotice("");
    try {
      await request(`/users/${id}`, { method: "DELETE" });
      setNotice("User deleted.");
      loadUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-16">
      <div>
        <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-primary">
          Customers
        </h1>
        <p className="font-body text-body-md text-on-surface-variant mt-2">
          Manage studio members and accounts.
        </p>
      </div>

      <section className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
              <th className="py-4 px-4 font-normal">ID</th>
              <th className="py-4 px-4 font-normal">Name</th>
              <th className="py-4 px-4 font-normal">Email</th>
              <th className="py-4 px-4 font-normal">Role</th>
              <th className="py-4 px-4 font-normal text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="font-body text-body-md">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-on-surface-variant">
                  Loading customers...
                </td>
              </tr>
            ) : (
              users.map((user) => (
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
                  <td className="py-4 px-4 text-right">
                    {user.id === session?.id ? (
                      <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest">
                        You
                      </span>
                    ) : (
                      <button
                        onClick={() => removeUser(user.id)}
                        className="font-label-sm text-label-sm text-error hover:underline uppercase tracking-widest"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
