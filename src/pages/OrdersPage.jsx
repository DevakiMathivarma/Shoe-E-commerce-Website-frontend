// src/pages/OrdersPage.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/OrderPages.css";
import api from "../services/axios";
import { motion } from "framer-motion";

/**
 * Helper: get a sensible thumbnail URL from an order object.
 * Supports multiple shapes:
 *  - order.items[].product.main_image
 *  - order.items[].product.images[0]
 *  - order.items[].snapshot?.image
 *  - order.items[].product_snapshot.main_image
 *  - order.items[].name (no image)
 */
function getThumbnailUrl(order) {
  try {
    const items = order.items || [];
    if (!items.length) return "/assets/placeholder.png";
    const first = items[0];

    // product object (if you include product nested)
    if (first.product) {
      if (first.product.main_image) return first.product.main_image;
      if (Array.isArray(first.product.images) && first.product.images.length) return first.product.images[0];
      if (first.product.mainImage) return first.product.mainImage;
    }

    // snapshot or product_snapshot
    if (first.snapshot && first.snapshot.image) return first.snapshot.image;
    if (first.product_snapshot && first.product_snapshot.main_image) return first.product_snapshot.main_image;
    if (first.product_snapshot && first.product_snapshot.image) return first.product_snapshot.image;

    // fallback to any url-like field
    if (first.image) return first.image;

    return "/assets/placeholder.png";
  } catch (e) {
    return "/assets/placeholder.png";
  }
}

function getOrderTitle(order) {
  // Prefer item.name -> product.name -> fallback
  try {
    const items = order.items || [];
    if (items.length) {
      const first = items[0];
      if (first.name) return first.name;
      if (first.product && (first.product.name || first.product.title)) return first.product.name || first.product.title;
      if (order.title) return order.title;
    }
    // maybe order has a top-level title
    return order.order_number ? `Order ${order.order_number}` : `Order ${order.id || ""}`;
  } catch (e) {
    return `Order ${order.order_number || order.id || ""}`;
  }
}

export default function OrdersPage(){
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    async function load(){
      setLoading(true);
      setError(null);

      // Try backend first
      try {
        const res = await api.get("/orders/"); // ensure your axios baseURL is correct (e.g. /api)

        if (!cancelled) {
          // handle paginated response if DRF returns {results: [...]} or direct list
          const data = Array.isArray(res.data) ? res.data : (res.data.results || res.data || []);
          setOrders(data);
          setLoading(false);
          return;
        }
      } catch (err) {
        // continue to fallback
        console.warn("Orders fetch failed:", err);
      }

      // Fallback to local storage
      try {
        const local = JSON.parse(localStorage.getItem("local_orders") || "[]");
        if (!cancelled) {
          // show newest first
          setOrders((Array.isArray(local) ? local.slice().reverse() : []));
          setLoading(false);
        }
      } catch (e) {
        if (!cancelled) {
          setError("Failed to load orders.");
          setLoading(false);
        }
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="orders-root">
        <h2>Your Orders</h2>
        <div className="orders-list">
          <div className="empty">Loading orders…</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-root">
        <h2>Your Orders</h2>
        <div className="orders-list">
          <div className="empty">Error: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="orders-root">
      <h2>Your Orders</h2>
      <div className="orders-list">
        {orders.length === 0 && <div className="empty">You have not placed any orders yet.</div>}
        {orders.map(o => {
          const key = o.order_number ?? o.id ?? Math.random().toString(36).slice(2,9);
          const thumb = getThumbnailUrl(o);
          const title = getOrderTitle(o);
          const date = new Date(o.created_at || o.created || Date.now()).toLocaleString();
          const price = (o.total !== undefined && o.total !== null) ? `₹${o.total}` : (o.subtotal ? `₹${o.subtotal}` : "—");
          const status = (o.status || "Placed");

          return (
            <motion.div
              key={key}
              className="order-card"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/order/track/${o.id ?? o.order_number}`)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") navigate(`/order/track/${o.id ?? o.order_number}`); }}
            >
              <div className="oc-left">
                <img src={thumb} alt={title} onError={(e)=>{ e.currentTarget.src = "/assets/placeholder.png"; }} />
              </div>

              <div className="oc-mid">
                <div className="oc-title">{title}</div>
                <div className="oc-sub">Order no #{o.order_number ?? o.id} • {price}</div>
                <div className="oc-date">{date}</div>
              </div>

              <div className="oc-right">
                <div className={`oc-status ${String(status).toLowerCase()}`}>{status}</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
