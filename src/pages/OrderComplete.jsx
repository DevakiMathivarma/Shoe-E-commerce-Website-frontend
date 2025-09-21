// src/pages/OrderComplete.jsx
import React, { useEffect, useState, useContext } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/OrderPages.css";
import { CartContext } from "../contexts/CartContext";
import api from "../services/axios";

export default function OrderComplete(){
  const { orderId } = useParams(); // can be numeric id or order_number string
  const navigate = useNavigate();
  const { clearCart } = useContext(CartContext);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = "Order confirmation";
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      // Helper to read local fallback orders from either key (`local_orders` or `localOrders`)
      const readLocalOrders = () => {
        try {
          const a = JSON.parse(localStorage.getItem("local_orders") || "null");
          if (Array.isArray(a) && a.length) return a;
        } catch (e) {
          // ignore
        }
        try {
          const b = JSON.parse(localStorage.getItem("localOrders") || "null");
          if (Array.isArray(b) && b.length) return b;
        } catch (e) {
          // ignore
        }
        return [];
      };

      // If there's no orderId, try local fallback (last local order)
      if (!orderId) {
        try {
          const all = readLocalOrders();
          const last = all[all.length - 1] ?? null;
          if (!cancelled) setOrder(last);
          return;
        } finally {
          if (!cancelled) setLoading(false);
        }
      }

      // --- NEW: skip backend fetch for client-only backup ids like "local-..." ---
      if (String(orderId).startsWith("local-")) {
        try {
          const all = readLocalOrders();
          const found = all.find(o =>
            String(o.id) === String(orderId) || String(o.order_number) === String(orderId)
          ) || all[all.length - 1] || null;
          if (!cancelled) {
            setOrder(found);
            if (!found) setError("Could not find the local order.");
          }
          return;
        } finally {
          if (!cancelled) setLoading(false);
        }
      }
      // ------------------------------------------------------------------------

      // Try to fetch from backend. Backend base URL may include /api in axios config.
      try {
        const res = await api.get(`/orders/${orderId}/`);
        if (!cancelled) setOrder(res.data);
      } catch (err) {
        // Backend fetch failed — attempt local fallback lookup
        const all = readLocalOrders();
        const found = all.find(o =>
          String(o.id) === String(orderId) || String(o.order_number) === String(orderId)
        ) || all[all.length - 1] || null;

        if (!cancelled) {
          setOrder(found);
          if (!found) setError("Could not find the order. If you placed the order as a guest, please check your email for confirmation.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();

    // Attempt to clear cart (await if available)
    (async () => {
      try {
        if (typeof clearCart === "function") await clearCart();
      } catch (err) {
        // don't block — just warn
      }
    })();

    return () => { cancelled = true; };
  }, [orderId, clearCart]);

  const goViewOrders = async () => {
    setBusy(true);
    try {
      navigate("/orders");
    } finally {
      setBusy(false);
    }
  };

  const goTrack = async () => {
    setBusy(true);
    try {
      const idOrNumber =  order?.id;
      if (idOrNumber) navigate(`/order/track/${idOrNumber}`);
      else navigate("/orders");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="order-complete-root">
        <div className="order-complete-card">
          <h2>Loading order…</h2>
        </div>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="order-complete-root">
        <div className="order-complete-card">
          <h2>Order not found</h2>
          <p>{error}</p>
          <div className="action-row-oc">
            <button className="btn btn-outline" onClick={() => navigate("/")}>Back to shop</button>
            <button className="btn btn-primary" onClick={() => navigate("/orders")}>View my orders</button>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="order-complete-root">
        <div className="order-complete-card">
          <h2>No order information available</h2>
          <p>Please contact support if you believe this is an error.</p>
          <div className="action-row-oc">
            <button className="btn btn-outline" onClick={() => navigate("/")}>Continue shopping</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="order-complete-root" role="main" aria-labelledby="order-complete-title">
      <motion.div
        className="order-complete-card"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <motion.div className="check-wrap" initial="hidden" animate="show" aria-hidden>
          <motion.div className="check-circle"
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 120 }}
            title="Order completed"
          >
            <motion.svg width="64" height="64" viewBox="0 0 24 24" fill="none" role="img" aria-hidden="true">
              <motion.path d="M20 6L9 17l-5-5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </motion.svg>
          </motion.div>

          {/* floating bubbles */}
          <motion.div className="bubbles" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {Array.from({length:10}).map((_,i)=>(

              <motion.span key={i} className="bubble"
                animate={{ y: [0, -18, 0], x: [0, (i%2?6:-6), 0], opacity: [1,0.6,1] }}
                transition={{ repeat: Infinity, duration: 3.5 + (i*0.1), delay: i*0.05 }}
              />
            ))}
          </motion.div>
        </motion.div>

        <h1 id="order-complete-title">Thank you — your order is placed</h1>
        <p className="oc-sub">
          We've received your order and it will ship in 3–7 business days.<br/>
          Your order number is <strong>#{order.id}</strong>
        </p>

        <div className="action-row-oc">
          <button
            onClick={goViewOrders}
            className="btn btn-outline"
            aria-label="View all orders"
            disabled={busy}
          >
            View Orders
          </button>

          <button
            onClick={goTrack}
            className="btn btn-primary"
            aria-label="Track this order"
            disabled={busy}
          >
            Track Order
          </button>
        </div>

      </motion.div>
    </div>
  );
}
