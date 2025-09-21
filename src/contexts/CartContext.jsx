// src/contexts/CartContext.jsx
import React, { createContext, useState, useEffect } from "react";
import api, { getAccessToken } from "../services/axios";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], total_items: 0, subtotal: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = async () => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      setCart({ items: [], total_items: 0, subtotal: 0 });
      return;
    }
    try {
      setLoading(true);
      const res = await api.get("/cart/");
      setCart(res.data);
    } catch (err) {
      console.error("fetchCart error", err);
      setCart({ items: [], total_items: 0, subtotal: 0 });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const addToCart = async ({ product_id, size = "", quantity = 1 }) => {
    if (!localStorage.getItem("access_token")) {
      // not authenticated — caller should handle redirect
      throw new Error("NOT_AUTHENTICATED");
    }
    const res = await api.post("/cart/add/", { product_id, size, quantity });
    // API returns full cart
    setCart(res.data.cart);
    return res.data.cart;
  };

  const removeItem = async (itemId) => {
    await api.delete(`/cart/item/${itemId}/remove/`);
    await fetchCart();
  };

  const updateItem = async (itemId, changes) => {
    const res = await api.patch(`/cart/item/${itemId}/`, changes);
    await fetchCart();
    return res.data;
  };

  return (
    <CartContext.Provider value={{ cart, loading, fetchCart, addToCart, removeItem, updateItem }}>
      {children}
    </CartContext.Provider>
  );
}
