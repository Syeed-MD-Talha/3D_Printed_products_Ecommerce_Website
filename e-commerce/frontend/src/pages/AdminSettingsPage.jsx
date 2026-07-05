import { useEffect, useState } from "react";
import { request } from "../api";

export default function AdminSettingsPage({ setNotice, setError }) {
  const [admin, setAdmin] = useState(null);
  const [profile, setProfile] = useState({ name: "", email: "" });
  const [password, setPassword] = useState({ current_password: "", new_password: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    request("/auth/me")
      .then((data) => {
        setAdmin(data);
        setProfile({ name: data.name || "", email: data.email || "" });
      })
      .catch((err) => setError(err.message || "Failed to load admin profile."));
  }, [setError]);

  const updateProfile = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!admin) return;

    setSavingProfile(true);
    try {
      await request(`/users/${admin.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: profile.name,
          email: profile.email,
        }),
      });
      setNotice("Profile updated.");
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const updatePassword = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    setSavingPassword(true);
    try {
      await request("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          current_password: password.current_password,
          new_password: password.new_password,
        }),
      });
      setNotice("Password changed.");
      setPassword({ current_password: "", new_password: "" });
    } catch (err) {
      setError(err.message || "Failed to change password.");
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-16">
      <div>
        <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-primary">
          Settings
        </h1>
        <p className="font-body text-body-md text-on-surface-variant mt-2">
          Manage your admin account and security.
        </p>
      </div>

      <section className="border border-primary p-6 bg-surface-container-low">
        <h2 className="font-display text-headline-sm text-primary mb-6">Profile</h2>
        <form onSubmit={updateProfile} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest block mb-2">
              Name
            </label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="input-border-only w-full"
              required
            />
          </div>
          <div>
            <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest block mb-2">
              Email
            </label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              className="input-border-only w-full"
              required
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </section>

      <section className="border border-primary p-6 bg-surface-container-low">
        <h2 className="font-display text-headline-sm text-primary mb-6">Change Password</h2>
        <form onSubmit={updatePassword} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest block mb-2">
              Current Password
            </label>
            <input
              type="password"
              value={password.current_password}
              onChange={(e) =>
                setPassword({ ...password, current_password: e.target.value })
              }
              className="input-border-only w-full"
              required
            />
          </div>
          <div>
            <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-widest block mb-2">
              New Password
            </label>
            <input
              type="password"
              value={password.new_password}
              onChange={(e) =>
                setPassword({ ...password, new_password: e.target.value })
              }
              className="input-border-only w-full"
              required
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={savingPassword}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {savingPassword ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
