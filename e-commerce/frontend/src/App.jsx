import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { request } from "./api";
import Layout from "./components/Layout";
import AdminLayout from "./components/AdminLayout";
import Alert from "./components/Alert";
import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import StudioPage from "./pages/StudioPage";
import ArchivePage from "./pages/ArchivePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminOrdersPage from "./pages/AdminOrdersPage";
import AdminInventoryPage from "./pages/AdminInventoryPage";
import AdminCustomersPage from "./pages/AdminCustomersPage";
import NotFoundPage from "./pages/NotFoundPage";

function AdminRoute({ sessionLoading, isAdmin, onLogout, children }) {
  if (sessionLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-drafting-grid">
        <p className="font-body text-body-md text-on-surface-variant">Loading...</p>
      </div>
    );
  }
  if (!isAdmin) {
    return <Navigate to="/login" replace />;
  }
  return <AdminLayout onLogout={onLogout}>{children}</AdminLayout>;
}

function App() {
  const [session, setSession] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadSession = async () => {
    setSessionLoading(true);
    try {
      const me = await request("/auth/me");
      setSession(me);
    } catch {
      setSession(null);
    }
    setSessionLoading(false);
  };

  useEffect(() => {
    loadSession();
  }, []);

  const logout = async () => {
    setError("");
    setNotice("");
    try {
      await request("/auth/logout", { method: "POST" });
      setNotice("Logged out.");
      await loadSession();
    } catch (err) {
      setError(err.message);
    }
  };

  const isAdmin = session?.role === "admin";

  return (
    <BrowserRouter>
      <Alert type="success" message={notice} onClose={() => setNotice("")} />
      <Alert type="error" message={error} onClose={() => setError("")} />

      <Routes>
        {/* Public routes */}
        <Route
          path="/"
          element={
            <Layout session={session} onLogout={logout}>
              <HomePage />
            </Layout>
          }
        />
        <Route
          path="/products"
          element={
            <Layout session={session} onLogout={logout}>
              <ProductsPage />
            </Layout>
          }
        />
        <Route
          path="/products/:id"
          element={
            <Layout session={session} onLogout={logout}>
              <ProductDetailPage />
            </Layout>
          }
        />
        <Route
          path="/studio"
          element={
            <Layout session={session} onLogout={logout}>
              <StudioPage />
            </Layout>
          }
        />
        <Route
          path="/archive"
          element={
            <Layout session={session} onLogout={logout}>
              <ArchivePage />
            </Layout>
          }
        />
        <Route
          path="/cart"
          element={
            <Layout session={session} onLogout={logout}>
              <CartPage />
            </Layout>
          }
        />
        <Route
          path="/checkout"
          element={
            <Layout session={session} onLogout={logout}>
              <CheckoutPage />
            </Layout>
          }
        />
        <Route
          path="/login"
          element={
            <Layout session={session} onLogout={logout}>
              <LoginPage
                onSessionChange={loadSession}
                setNotice={setNotice}
                setError={setError}
              />
            </Layout>
          }
        />
        <Route
          path="/register"
          element={
            <Layout session={session} onLogout={logout}>
              <RegisterPage
                onSessionChange={loadSession}
                setNotice={setNotice}
                setError={setError}
              />
            </Layout>
          }
        />

        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute sessionLoading={sessionLoading} isAdmin={isAdmin} onLogout={logout}>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <AdminRoute sessionLoading={sessionLoading} isAdmin={isAdmin} onLogout={logout}>
              <AdminOrdersPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/inventory"
          element={
            <AdminRoute sessionLoading={sessionLoading} isAdmin={isAdmin} onLogout={logout}>
              <AdminInventoryPage setNotice={setNotice} setError={setError} />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/customers"
          element={
            <AdminRoute sessionLoading={sessionLoading} isAdmin={isAdmin} onLogout={logout}>
              <AdminCustomersPage setNotice={setNotice} setError={setError} />
            </AdminRoute>
          }
        />

        <Route
          path="*"
          element={
            <Layout session={session} onLogout={logout}>
              <NotFoundPage />
            </Layout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
