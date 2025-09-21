// src/pages/CartPage.jsx
import React, { useContext, useEffect, useState } from "react";
import { CartContext } from "../contexts/CartContext";
import { motion } from "framer-motion";
import "../styles/CartPage.css";
import { FiTrash2 } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

export default function CartPage() {
  const { cart, loading, removeItem, updateItem, fetchCart } = useContext(CartContext);
  const [localQuantities, setLocalQuantities] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    fetchCart();
  }, []);

  useEffect(() => {
    // initialize localQuantities
    const q = {};
    (cart.items || []).forEach(it => q[it.id] = it.quantity);
    setLocalQuantities(q);
  }, [cart]);

  const handleChangeQty = async (itemId, value) => {
    setLocalQuantities(prev => ({ ...prev, [itemId]: value }));
    await updateItem(itemId, { quantity: value });
  };

  const handleRemove = async (itemId) => {
    await removeItem(itemId);
  };

  return (
    <div className="cart-page container">
      <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Your Cart</motion.h1>

      <div className="continue-row">
        <button className="continue-btn" onClick={() => navigate("/products")}>--Continue Shopping</button>
        <div className="arrival-note">Free &amp; Fast arriving by Monday  — Order within 23 hours, 59 minutes, 50 seconds</div>
      </div>

      <motion.div className="cart-list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        {loading ? <div>Loading…</div> : (cart.items || []).map(item => (
          <motion.div key={item.id} className="cart-row" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.28 }}>
            <div className="col image-col">
              <img src={item.product.main_image || "/assets/placeholder.png"} alt={item.product.name} />
            </div>

            <div className="col info-col">
              <div className="product-name">{item.product.name}</div>
              <div className="product-short">{item.product.short_description}</div>
              <div className="product-mrp">MRP ₹{item.product.mrp}</div>
            </div>

            <div className="col options-col">
              <label>Size</label>
              <select value={item.size || ""} onChange={(e) => updateItem(item.id, { size: e.target.value })}>
                {/* show product.sizes if available */}
                {(item.product.sizes || []).map(s => <option key={s} value={s}>{s}</option>)}
              </select>

              <label>Quantity</label>
              <select value={localQuantities[item.id] || item.quantity} onChange={(e) => handleChangeQty(item.id, parseInt(e.target.value))}>
                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>

            <div className="col remove-col">
              <button className="remove-btn" onClick={() => handleRemove(item.id)}><FiTrash2/> Remove</button>
            </div>
          </motion.div>
        ))}

        <hr />

        <div className="summary-row">
          <div className="summary-left"/>
          <div className="summary-right">
            <div className="summary-line"><span>Summary</span></div>
            <div className="summary-line"><span>Total</span><span>₹{cart.subtotal || 0}</span></div>
            <div className="summary-line"><span>Delivery</span><span>Free</span></div>
<button
  className="checkout-btn"
  onClick={() => navigate("/checkout")}
>
  🔒 Checkout Securely
</button>
          </div>
        </div>

        <div className="express">
          <h4>Express Checkout</h4>
          <div className="payments">
            <div className="pm">G Pay</div>
            <div className="pm">PayPal</div>
            <div className="pm">clearpay</div>
            <div className="pm">Klarna</div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
