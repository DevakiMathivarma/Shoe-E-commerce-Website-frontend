// src/pages/OrderTrack.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/axios";
import "../styles/OrderPages.css";
import { motion } from "framer-motion";

export default function OrderTrack() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);

      // If this is a local-only order id (local-...), avoid calling backend
      if (orderId && String(orderId).startsWith("local-")) {
        try {
          const all = JSON.parse(localStorage.getItem("local_orders") || "[]");
          const fallback =
            all.find((o) => String(o.id) === String(orderId)) ||
            all[all.length - 1] ||
            null;
          if (!cancelled) setOrder(fallback);
          return;
        } finally {
          if (!cancelled) setLoading(false);
        }
      }

      // Otherwise attempt backend fetch
      try {
        const res = await api.get(`/orders/${orderId}/`);
        if (!cancelled) {
          setOrder(res.data);
          setLoading(false);
        }
      } catch (err) {
        // fallback to localStorage
        const all = JSON.parse(localStorage.getItem("local_orders") || "[]");
        const fallback =
          all.find((o) => String(o.id) === String(orderId)) ||
          all[all.length - 1] ||
          null;
        if (!cancelled) {
          setOrder(fallback);
          setLoading(false);
        }
      }
    }

    load();
    return () => { cancelled = true; };
  }, [orderId]);

  if (loading) {
    return (
      <div className="orders-root">
        <div className="loading">Loading order details…</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="orders-root">
        <div className="empty">Order not found.</div>
      </div>
    );
  }

  // -------- Timeline construction --------
  const statusSteps = ["placed", "dispatched", "in_transit", "delivered"];
  const statusLabels = {
    placed: "Order Placed",
    dispatched: "Order Dispatched",
    in_transit: "Order In Transit",
    delivered: "Delivered",
  };
  const statusNotes = {
    placed: "We’ve received your order",
    dispatched: "Handed over to courier",
    in_transit: "On the way to you",
    delivered: "Delivered successfully",
  };

  // Decide which step is active based on order.status
  const currentStatus = order.status || "placed";
  const activeIndex = statusSteps.indexOf(currentStatus);

  const timeline = statusSteps.map((key, idx) => ({
    key,
    title: statusLabels[key],
    note: statusNotes[key],
    date:
      idx <= activeIndex
        ? new Date(
            key === "placed"
              ? order.created_at || order.created || Date.now()
              : order.updated_at || Date.now()
          ).toLocaleString()
        : null,
    state: idx < activeIndex ? "done" : idx === activeIndex ? "active" : "pending",
  }));
// (keep imports and hooks above as-is)

  // -------- Helpers (updated) --------
  const firstItem = order.items?.[0] || null;
  // const image =
  //   firstItem?.product?.main_image ||
  //   (firstItem?.product?.images && firstItem.product.images[0]) ||
  //   firstItem?.main_image ||
  //   "/assedts/placeholder.png";
  const API_BASE = import.meta.env.VITE_API_BASE;
const image = firstItem?.main_image
  ? `${API_BASE}/${firstItem.main_image}`
  : "/assets/placeholder.png";

  const title = firstItem?.name || firstItem?.product?.name || "Order item";
  const itemsCount = (order.items && order.items.length) || 0;

  return (
    <div className="orders-root">
      <button className="back-btn" onClick={() => navigate(-1)}>
        ← Back
      </button>
      <h2>Track Your Order</h2>

      <motion.div
        className="track-card"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Header: shows first item's image + indicates if more items exist */}
        <div className="track-header">
          <motion.img
            src={image}
            alt={title}
            className="track-img"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          />
          <div>
            <div className="track-title">
              {title}
              {itemsCount > 1 && (
                <span className="more-items"> {" "} +{itemsCount - 1} more</span>
              )}
            </div>
            <div className="track-sub">
              Order no #{order.order_number ?? order.id} •{" "}
              {order.payment_method || "COD"}
            </div>
            <div className="track-eta">
              Exp: Delivery by{" "}
              {new Date(Date.now() + 3 * 24 * 3600 * 1000).toLocaleDateString()}
            </div>
          </div>
        </div>

        {/* Timeline (unchanged) */}
        <div className="timeline">
          {timeline.map((t, i) => (
            <motion.div
              key={t.key}
              className={`timeline-item ${t.state}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.2 }}
            >
              <div className="timeline-dot" />
              <div className="timeline-body">
                <div className="timeline-title">{t.title}</div>
                <div className="timeline-date">{t.date || ""}</div>
                <div className="timeline-note">{t.note}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Full items list (new) */}
        <div className="order-items">
          <h3>Items ({itemsCount})</h3>
          {itemsCount === 0 && <div className="empty">No order items found.</div>}
          {order.items.map((it) => {
            // support both flattened and nested product shapes
            const itImage =
              it.product?.main_image ||
              (it.product?.images && it.product.images[0]) ||
              it.image ||
              "/assets/placeholder.png";
            const itTitle = it.name || it.product?.name || `Product ${it.product_id || it.id}`;
            const qty = it.quantity ?? it.qty ?? 1;
            const size = it.size || it.variant || "";
            const price = it.price ?? it.line_total ?? it.line_price ?? "";

            return (
              <div className="order-item" key={it.id}>
                <img src={itImage} alt={itTitle} className="order-item-img" />
                <div className="order-item-body">
                  <div className="order-item-title">{itTitle}</div>
                  <div className="order-item-meta">
                    <span>Qty: {qty}</span>
                    {size && <span> • Size: {size}</span>}
                  </div>
                </div>
                <div className="order-item-price">
                  {typeof price === "string" || typeof price === "number"
                    ? `₹${price}`
                    : String(price)}
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );

}
