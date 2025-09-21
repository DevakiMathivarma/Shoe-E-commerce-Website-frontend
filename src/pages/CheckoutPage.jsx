import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CartContext } from "../contexts/CartContext";
import "../styles/CheckoutPage.css";
import api from "../services/axios";

export default function CheckoutPage() {
  const { cart, fetchCart } = useContext(CartContext);
  const navigate = useNavigate();
  const location = useLocation();

  // Read navigation state (Buy Now uses: { fromProduct, size, quantity, color })
  const navState = location.state || {};
  const singleProduct = navState.fromProduct ?? null;
  const singleSize = navState.size ?? null;
  const singleQuantity = Number(navState.quantity ?? 1);
  const singleColor = navState.color ?? null;

  useEffect(() => {
    if (!singleProduct && typeof fetchCart === "function") {
      fetchCart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [singleProduct]);

  // Form state
  const [personal, setPersonal] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: ""
  });

  const [paymentMethod, setPaymentMethod] = useState("card");
  const [card, setCard] = useState({
    holder: "",
    number: "",
    cvv: "",
    expiry: ""
  });

  const [shipping, setShipping] = useState({
    address1: "",
    city: "",
    state: "",
    landmark: "",
    pincode: ""
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");

  // Items to checkout
  const cartItems = cart?.items ?? [];
  const displayedItems = singleProduct
    ? [
        {
          product: singleProduct,
          id: singleProduct.id || singleProduct.pk || null,
          quantity: singleQuantity,
          size: singleSize,
          color: singleColor,
          price: singleProduct.mrp ?? singleProduct.price ?? 0
        }
      ]
    : cartItems;

  const subtotal = displayedItems.reduce((s, it) => {
    const price = (it.product?.mrp ?? it.product?.price ?? it.price ?? 0);
    return s + price * (it.quantity ?? 1);
  }, 0);

  const items = displayedItems;

  // Validation helpers
  const validatePersonal = () => {
    const e = {};
    if (!personal.firstName.trim()) e.firstName = "First name required";
    if (!personal.lastName.trim()) e.lastName = "Last name required";
    if (!/^\S+@\S+\.\S+$/.test(personal.email)) e.email = "Valid email required";
    if (!/^\d{7,15}$/.test(personal.phone.replace(/\D/g, ""))) e.phone = "Valid phone required";
    return e;
  };

  const validateShipping = () => {
    const e = {};
    if (!shipping.address1.trim()) e.address1 = "Address required";
    if (!shipping.city.trim()) e.city = "City required";
    if (!shipping.state.trim()) e.state = "State required";
    if (!/^\d{4,6}$/.test(shipping.pincode)) e.pincode = "Valid pincode required";
    return e;
  };

  const validatePayment = () => {
    const e = {};
    if (paymentMethod !== "cod") {
      if (paymentMethod === "card" || paymentMethod === "klarna") {
        if (!/^[\w\s]{2,70}$/.test(card.holder)) e.cardHolder = "Card holder required";
        if (!/^\d{12,19}$/.test(card.number.replace(/\s+/g, ""))) e.cardNumber = "Card number must be 12-19 digits";
        if (!/^\d{3,4}$/.test(card.cvv)) e.cvv = "CVV 3-4 digits";
        if (!/^(0[1-9]|1[0-2])\/?([0-9]{2,4})$/.test(card.expiry)) e.expiry = "Expiry MM/YY";
      }
    }
    return e;
  };

  const handleCancel = (e) => {
    e?.preventDefault();
    setPersonal({ firstName: "", lastName: "", email: "", phone: "" });
    setCard({ holder: "", number: "", cvv: "", expiry: "" });
    setShipping({ address1: "", city: "", state: "", landmark: "", pincode: "" });
    setPaymentMethod("card");
    setErrors({});
    setNotice("");
    window.scrollTo(0, 0);
  };

  // MAIN: place order
  const handleOrder = async (ev) => {
    ev?.preventDefault();
    setNotice("");
    const ePersonal = validatePersonal();
    const eShipping = validateShipping();
    const ePayment = validatePayment();
    const allErrors = { ...ePersonal, ...eShipping, ...ePayment };
    setErrors(allErrors);
    if (Object.keys(allErrors).length > 0) {
      setNotice("Please fix the highlighted fields.");
      return;
    }

    // --- FIX: map frontend payment methods to backend choices ---
    const mapPaymentMethodToChoice = (m) => {
      if (!m) return "COD";
      const mm = String(m).toLowerCase();
      if (mm === "cod") return "COD";
      if (mm === "card") return "CARD";
      if (mm === "gpay" || mm === "upi") return "UPI";
      if (mm === "wallet") return "WALLET";
      return "GATEWAY"; // paypal, klarna, clearpay → generic gateway
    };
    const mappedPaymentMethod = mapPaymentMethodToChoice(paymentMethod);
    // -----------------------------------------------------------

    const payload = {
      items: items.map(it => ({
        product_id: it.product?.id ?? it.id,
        name: it.product?.name ?? it.name,
        quantity: it.quantity,
        size: it.size || null,
        color: it.color || null,
        price: it.product?.mrp ?? it.price
      })),
      subtotal,
      delivery_fee: 0,
      total: subtotal,
      personal,
      shipping,
      payment: {
        method: mappedPaymentMethod,
        details: mappedPaymentMethod === "COD" ? null : {
          card: mappedPaymentMethod === "CARD" || mappedPaymentMethod === "GATEWAY" ? { ...card } : null
        }
      },
      created_at: new Date().toISOString()
    };

    setSubmitting(true);

    try {
      const res = await api.post("/orders/", payload);
      const data = res.data || {};
      const orderId = data?.id ?? data?.order_number ?? data?.orderId ?? null;

      setNotice("Order placed successfully!");

      try { if (typeof fetchCart === "function") await fetchCart(); } catch (e) { /* ignore */ }

      if (orderId) {
        navigate(`/order/complete/${orderId}`);
      } else {
        const backupId = `local-${Date.now()}`;
        const localOrders = JSON.parse(localStorage.getItem("localOrders") || "[]");
        localOrders.push({ id: backupId, payload, created_at: new Date().toISOString() });
        localStorage.setItem("localOrders", JSON.stringify(localOrders));
        navigate(`/order/complete/${backupId}`);
      }
    } catch (err) {
      console.error("Order save failed:", err);

      let serverMessage = "";
      if (err?.response?.data) {
        const d = err.response.data;
        if (typeof d === "string") serverMessage = d;
        else if (d.detail) serverMessage = d.detail;
        else {
          try {
            const entries = Object.entries(d).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : String(v)}`);
            serverMessage = entries.join(" — ");
          } catch (e) {
            serverMessage = JSON.stringify(d);
          }
        }
      } else if (err?.message) {
        serverMessage = err.message;
      }

      const backupId = `local-${Date.now()}`;
      const localOrders = JSON.parse(localStorage.getItem("localOrders") || "[]");
      localOrders.push({ id: backupId, payload, error: serverMessage || String(err), created_at: new Date().toISOString() });
      localStorage.setItem("localOrders", JSON.stringify(localOrders));

      setNotice(serverMessage ? `Server: ${serverMessage}` : "Server error — order saved locally. You'll see confirmation page.");
      navigate(`/order/complete/${backupId}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentSelect = (method) => {
    setPaymentMethod(method);
    setErrors(prev => {
      const copy = { ...prev };
      delete copy.cardHolder;
      delete copy.cardNumber;
      delete copy.cvv;
      delete copy.expiry;
      return copy;
    });
  };

  const updateNested = (setter) => (field) => (e) => {
    const val = e?.target?.value ?? e;
    setter(prev => ({ ...prev, [field]: val }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  return (
    <div className="checkout-root">
      <h2 className="checkout-heading">Checkout</h2>

      <div className="checkout-grid">
        {/* LEFT: Order Summary */}
        <aside className="order-summary" aria-labelledby="order-summary-heading">
          <div className="title">Order Summary</div>

          {items.length === 0 ? (
            <div style={{ opacity: 0.9 }}>Your cart is empty.</div>
          ) : (
            <>
              {items.map((it, idx) => (
                <div key={idx} className="order-item" title={it.product?.name || ""}>
                  <div className="img">
                    <img src={it.product?.main_image || "/assets/placeholder.png"} alt={it.product?.name || ""} />
                  </div>
                  <div className="meta">
                    <div className="name">{it.product?.name}</div>
                    <div className="small">Size: {it.size || "-"}</div>
                    <div className="small">Quantity: {it.quantity}</div>
                    {it.color && <div className="small">Color: {it.color}</div>}
                    <div style={{ height: 6 }} />
                    <div className="small">MRP</div>
                    <div style={{ fontWeight: 900 }}>₹{it.product?.mrp ?? it.price}</div>
                  </div>
                </div>
              ))}

              <div className="sep" />

              <div className="summary-lines">
                <div className="row"><span>Amount</span><span>₹{subtotal}</span></div>
                <div className="row"><span>Delivery fees</span><span>Free</span></div>
                <div className="row total"><span>Total</span><span>₹{subtotal}</span></div>
              </div>
            </>
          )}
        </aside>

        {/* RIGHT: Form */}
        <form className="checkout-form" onSubmit={handleOrder} noValidate>
          <div className="section">
            <div className="section-title">Complete Your Order</div>

            <div className="subsection">
              <div className="label">Personal Details</div>
              <div className="form-grid">
                <div className="field">
                  <div className="label">First Name</div>
                  <input className="input" placeholder="Enter your first name" value={personal.firstName} onChange={updateNested(setPersonal)("firstName")} />
                  {errors.firstName && <div className="error">{errors.firstName}</div>}
                </div>

                <div className="field">
                  <div className="label">Last Name</div>
                  <input className="input" placeholder="Enter your last name" value={personal.lastName} onChange={updateNested(setPersonal)("lastName")} />
                  {errors.lastName && <div className="error">{errors.lastName}</div>}
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <div className="label">Email id</div>
                  <input className="input" placeholder="Enter your email" value={personal.email} onChange={updateNested(setPersonal)("email")} />
                  {errors.email && <div className="error">{errors.email}</div>}
                </div>

                <div className="field">
                  <div className="label">Phone Number</div>
                  <input className="input" placeholder="Enter your phone no" value={personal.phone} onChange={updateNested(setPersonal)("phone")} />
                  {errors.phone && <div className="error">{errors.phone}</div>}
                </div>
              </div>
            </div>

            <hr style={{ margin: "18px 0", border: "none", height: 1, background: "#e3e3e3" }} />

            <div className="subsection">
              <div className="label">Payment Details</div>

              <div className="payment-methods" role="tablist" aria-label="Payment methods">
                <div className={`method ${paymentMethod === "card" ? "active" : ""}`} onClick={() => handlePaymentSelect("card")}>Card</div>
                <div className={`method ${paymentMethod === "gpay" ? "active" : ""}`} onClick={() => handlePaymentSelect("gpay")}>G Pay</div>
                <div className={`method ${paymentMethod === "paypal" ? "active" : ""}`} onClick={() => handlePaymentSelect("paypal")}>PayPal</div>
                <div className={`method ${paymentMethod === "clearpay" ? "active" : ""}`} onClick={() => handlePaymentSelect("clearpay")}>clearpay</div>
                <div className={`method ${paymentMethod === "klarna" ? "active" : ""}`} onClick={() => handlePaymentSelect("klarna")}>Klarna</div>
                <div className={`method ${paymentMethod === "cod" ? "active" : ""}`} onClick={() => handlePaymentSelect("cod")}>Cash on Delivery</div>
              </div>

              {(paymentMethod === "card" || paymentMethod === "klarna") && (
                <div style={{ marginTop: 8 }}>
                  <div className="form-grid">
                    <div className="field">
                      <div className="label">Card Holder Name</div>
                      <input className="input" placeholder="Enter name" value={card.holder} onChange={updateNested(setCard)("holder")} />
                      {errors.cardHolder && <div className="error">{errors.cardHolder}</div>}
                    </div>

                    <div className="field">
                      <div className="label">Card Number</div>
                      <input className="input" placeholder="Enter card number" value={card.number} onChange={updateNested(setCard)("number")} />
                      {errors.cardNumber && <div className="error">{errors.cardNumber}</div>}
                    </div>
                  </div>

                  <div className="form-grid">
                    <div className="field">
                      <div className="label">CVV</div>
                      <input className="input" placeholder="123" value={card.cvv} onChange={updateNested(setCard)("cvv")} />
                      {errors.cvv && <div className="error">{errors.cvv}</div>}
                    </div>

                    <div className="field">
                      <div className="label">Expiration Date</div>
                      <input className="input" placeholder="MM/YY" value={card.expiry} onChange={updateNested(setCard)("expiry")} />
                      {errors.expiry && <div className="error">{errors.expiry}</div>}
                    </div>
                  </div>
                </div>
              )}

              {(paymentMethod === "gpay" || paymentMethod === "paypal" || paymentMethod === "clearpay") && (
                <div className="small-note">You will be redirected to {paymentMethod.toUpperCase()} to complete payment.</div>
              )}
            </div>

            <hr style={{ margin: "18px 0", border: "none", height: 1, background: "#e3e3e3" }} />

            <div className="subsection">
              <div className="label">Shipping Address</div>
              <div className="field" style={{ marginBottom: 10 }}>
                <div className="label">Address Line 1</div>
                <input className="input" placeholder="Enter your address" value={shipping.address1} onChange={updateNested(setShipping)("address1")} />
                {errors.address1 && <div className="error">{errors.address1}</div>}
              </div>

              <div className="form-grid">
                <div className="field">
                  <div className="label">City</div>
                  <input className="input" placeholder="Your city" value={shipping.city} onChange={updateNested(setShipping)("city")} />
                  {errors.city && <div className="error">{errors.city}</div>}
                </div>
                <div className="field">
                  <div className="label">State</div>
                  <input className="input" placeholder="Your state" value={shipping.state} onChange={updateNested(setShipping)("state")} />
                  {errors.state && <div className="error">{errors.state}</div>}
                </div>
              </div>

              <div className="form-grid">
                <div className="field">
                  <div className="label">Landmark</div>
                  <input className="input" placeholder="Any landmark (famous place/null)" value={shipping.landmark} onChange={updateNested(setShipping)("landmark")} />
                </div>
                <div className="field">
                  <div className="label">Pincode</div>
                  <input className="input" placeholder="Code" value={shipping.pincode} onChange={updateNested(setShipping)("pincode")} />
                  {errors.pincode && <div className="error">{errors.pincode}</div>}
                </div>
              </div>
            </div>

            <div className="action-row" style={{ marginTop: 12 }}>
              <button type="button" className="btn cancel" onClick={handleCancel} disabled={submitting}>Cancel</button>
              <button type="submit" className="btn order" disabled={submitting}>{submitting ? "Placing..." : "Order Now"}</button>
            </div>

            {notice && <div style={{ marginTop: 12, color: "#444", fontWeight: 700 }}>{notice}</div>}
          </div>
        </form>
      </div>
    </div>
  );
}
