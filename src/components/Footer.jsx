// src/components/Footer.jsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import "../styles/footer.css";
import { FaFacebookF, FaInstagram, FaTwitter, FaFacebookMessenger } from "react-icons/fa";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState(null); // null | "sending" | "success" | "error"
  const [errorMsg, setErrorMsg] = useState("");

  const validateEmail = (e) =>
    typeof e === "string" &&
    !!e &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setErrorMsg("");
    if (!validateEmail(email)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/subscribe/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setStatus("error");
        setErrorMsg(json.detail || "Subscription failed. Try again later.");
        return;
      }

      setStatus("success");
      setEmail("");
      setTimeout(() => setStatus(null), 3000);
    } catch (err) {
      console.error(err);
      setStatus("error");
      setErrorMsg("Network error. Please try again.");
    }
  };

  return (
    <footer className="site-footer" role="contentinfo" aria-label="Site footer">
      <div className="footer-inner container">
        <motion.div
          className="footer-col contact-col"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h3>Contact Us</h3>
          <p>
            We'd love to hear from you!<br />
            Landline : XXXXXXXXXX<br />
            WhatsApp : +91XXXXXXXXXX<br />
            Email : stepup@gmail.com<br />
            Address: 2/38, yyyyyyyyyy<br />
            Tenkasi, Tamilnadu, India.
          </p>
        </motion.div>

        <motion.div
          className="footer-col shop-col"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.06 }}
        >
          <h3>Shop</h3>
          <ul>
            <li>New in</li>
            <li>Women</li>
            <li>Men</li>
            <li>Accessories</li>
            <li>Heels</li>
            <li>About us</li>
          </ul>
        </motion.div>

        <motion.div
          className="footer-col info-col"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.12 }}
        >
          <h3>Info</h3>
          <ul>
            <li>Search</li>
            <li>Return & Exchange Policy</li>
            <li>Privacy Policy</li>
            <li>Terms of Service</li>
            <li>Shipping Policy</li>
            <li>Blogs</li>
          </ul>
        </motion.div>

        <motion.div
          className="footer-col social-col"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.18 }}
        >
           <h3>Social Media</h3>
          <div className="social-icons" aria-hidden>
            <a href="#" aria-label="Facebook" className="social-link"><FaFacebookF /></a>
            <a href="#" aria-label="Instagram" className="social-link"><FaInstagram /></a>
            <a href="#" aria-label="Twitter" className="social-link"><FaTwitter /></a>
            <a href="#" aria-label="Meta" className="social-link"><FaFacebookMessenger /></a>
          </div>
        </motion.div>

        <motion.div
          className="footer-col newsletter-col"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.24 }}
        >
          <h3>Lets stay in touch !</h3>
          <p className="newsletter-sub">Sign up for exclusive offers, original stories, events and more.</p>

          <form className="newsletter-form" onSubmit={handleSubmit}>
            <label htmlFor="footer-subscribe" className="visually-hidden">Email</label>
            <input
              id="footer-subscribe"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              aria-label="Email for newsletter"
              required
            />
            <button
              type="submit"
              className="subscribe-btn"
              disabled={status === "sending"}
              aria-busy={status === "sending"}
            >
              {status === "sending" ? "Sending..." : "Subscribe"}
            </button>

            <div className="subscribe-feedback" role="status" aria-live="polite">
              {status === "success" && <span className="success">Subscribed — check your inbox!</span>}
              {status === "error" && <span className="error">{errorMsg}</span>}
              {errorMsg && status !== "error" && <span className="error">{errorMsg}</span>}
            </div>
          </form>
        </motion.div>
      </div>
    </footer>
  );
}
