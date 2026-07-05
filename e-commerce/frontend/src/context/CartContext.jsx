import { createContext, useContext, useEffect, useState } from "react";
import { request } from "../api";

const CartContext = createContext(null);

export function CartProvider({ children, session }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadCart = async () => {
    if (!session) {
      setItems([]);
      setTotal(0);
      setError("");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await request("/cart");
      setItems(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      const message = err?.message || "";
      if (message.toLowerCase().includes("authentication") || message.toLowerCase().includes("unauthorized")) {
        setItems([]);
        setTotal(0);
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, [session]);

  const setFromResponse = (data) => {
    setItems(data.items || []);
    setTotal(data.total || 0);
  };

  const addToCart = async (product, quantity = 1) => {
    if (!session) {
      throw new Error("Please log in to add items to your bag.");
    }
    const data = await request("/cart/items", {
      method: "POST",
      body: JSON.stringify({ product_id: product.id, quantity }),
    });
    setFromResponse(data);
    return data;
  };

  const updateQuantity = async (productId, quantity) => {
    if (!session) return;
    const data = await request(`/cart/items/${productId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    });
    setFromResponse(data);
    return data;
  };

  const removeFromCart = async (productId) => {
    if (!session) return;
    const data = await request(`/cart/items/${productId}`, {
      method: "DELETE",
    });
    setFromResponse(data);
    return data;
  };

  const clearCartError = () => setError("");

  const count = items.reduce((sum, item) => sum + (item.quantity || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items,
        total,
        count,
        loading,
        error,
        refreshCart: loadCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCartError,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
