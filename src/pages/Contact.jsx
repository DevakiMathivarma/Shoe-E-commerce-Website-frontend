// src/pages/Contact.jsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import api from "../services/axios"; // <- your axios instance (src/services/axios.js)
import "../styles/contact.css";

import rightImage from "../assets/shoe.PNG"; // place your right image here

export default function Contact() {
  // react-hook-form
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setError,
  } = useForm({ mode: "onTouched" });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null); // 'success' | 'error' | null

  // framer-motion variants
  const container = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.12,
      },
    },
  };
  const item = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  async function onSubmit(data) {
    setLoading(true);
    setResult(null);

    try {
      // Post to backend (axios instance takes care of baseURL)
      const res = await api.post("/contact/", data);

      // Treat 2xx as success
      if (res.status >= 200 && res.status < 300) {
        setResult("success");
        reset();
        // small success auto-hide after a while (optional)
        setTimeout(() => setResult(null), 5500);
      } else {
        setResult("error");
      }
    } catch (err) {
      // api.interceptors.response normalized errors with `normalized` (see axios.js)
      const normalized = err?.normalized ?? err?.response?.data ?? null;

      // If server returned field-level validation (DRF style), display under inputs
      if (normalized && typeof normalized === "object" && Object.keys(normalized).length > 0) {
        // possible shapes:
        // { name: ["This field is required."], email: ["Invalid."] }
        // or { detail: "Something went wrong" }
        let hadFieldError = false;
        for (const key of Object.keys(normalized)) {
          if (Array.isArray(normalized[key]) || typeof normalized[key] === "string") {
            // map field errors
            if (key !== "detail") {
              const message = Array.isArray(normalized[key]) ? normalized[key].join(" ") : String(normalized[key]);
              try {
                setError(key, { type: "server", message });
                hadFieldError = true;
              } catch (e) {
                // setError might throw if unknown field; ignore
              }
            }
          }
        }

        // If no field-level errors but there is a `detail` or generic message
        if (!hadFieldError && (normalized.detail || normalized.message)) {
          setResult("error");
        } else if (hadFieldError) {
          // highlight that server returned validation errors
          setResult("error");
        } else {
          setResult("error");
        }
      } else {
        // unknown network/server error
        setResult("error");
      }
      console.error("Contact submit error:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="contact-page">
      <section className="contact-hero container">
        {/* LEFT: Contact Info */}
        <div className="contact-left">
          <h2>Contact Us</h2>

          <div className="contact-info">
            <h3>For Online Orders</h3>
            <p>
              <strong>Inquiry / Complaint</strong>
              <br />
              9976357250
            </p>

            <p>
              <strong>Any other queries</strong>
              <br />
              9976357250
              <br />
              9976357250
              <br />
              10 AM - 7:00 PM
              <br />
              Email:{" "}
              <a href="mailto:customercarestepup.in@gmail.com">customercarestepup.in@gmail.com</a>
            </p>
          </div>
        </div>

        {/* RIGHT: Decorative image with teal ring */}
        <div className="contact-right" aria-hidden>
          <div className="contact-right-ring" />
          <motion.div
            className="contact-right-image"
            style={{ backgroundImage: `url(${rightImage})` }}
            initial={{ scale: 0.96, rotate: 0.5, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 120, damping: 18, duration: 0.9 }}
            whileHover={{ scale: 1.02, rotate: -1 }}
          />
        </div>
      </section>

      <hr className="divider" />

      {/* ENQUIRY FORM */}
       <h3 className="enquiry-title">Enquiry Form</h3>
      <section className="enquiry container">
       

        <form className="enquiry-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <motion.div
            className="form-grid"
            variants={container}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.18 }}
          >
            {/* NAME (full width) */}
            <motion.div variants={item} className="field-full">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                {...register("name", {
                  required: "Name is required",
                  minLength: { value: 2, message: "Enter at least 2 characters" },
                  maxLength: { value: 80, message: "Name is too long" },
                })}
                aria-invalid={errors.name ? "true" : "false"}
                placeholder="Your full name"
                className={errors.name ? "input-error" : ""}
              />
              {errors.name && <p className="field-error">{errors.name.message}</p>}
            </motion.div>

            {/* EMAIL */}
            <motion.div variants={item} className="field-half">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                {...register("email", {
                  required: "Email is required",
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: "Enter a valid email",
                  },
                })}
                placeholder="you@domain.com"
                aria-invalid={errors.email ? "true" : "false"}
                className={errors.email ? "input-error" : ""}
              />
              {errors.email && <p className="field-error">{errors.email.message}</p>}
            </motion.div>

            {/* PHONE */}
            <motion.div variants={item} className="field-half">
              <label htmlFor="phone">Phone</label>
              <input
                id="phone"
                {...register("phone", {
                  required: "Phone is required",
                  pattern: { value: /^[0-9]{7,15}$/, message: "Enter a valid phone (7–15 digits)" },
                })}
                placeholder="9876543210"
                aria-invalid={errors.phone ? "true" : "false"}
                className={errors.phone ? "input-error" : ""}
              />
              {errors.phone && <p className="field-error">{errors.phone.message}</p>}
            </motion.div>

            {/* MESSAGE */}
            <motion.div variants={item} className="field-full">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                {...register("message", {
                  required: "Message is required",
                  minLength: { value: 8, message: "Please share more details" },
                  maxLength: { value: 2500, message: "Message is too long" },
                })}
                rows={6}
                placeholder="Write your enquiry here..."
                aria-invalid={errors.message ? "true" : "false"}
                className={errors.message ? "input-error" : ""}
              />
              {errors.message && <p className="field-error">{errors.message.message}</p>}
            </motion.div>

            {/* SUBMIT */}
            <motion.div variants={item} className="field-full">
              <button
                type="submit"
                className={`btn-send ${loading ? "loading" : ""}`}
                disabled={loading}
                aria-busy={loading}
              >
                {loading ? "Sending..." : "Send"}
              </button>

              {/* result / success animation */}
              <div className="result-area" aria-live="polite">
                {result === "success" && (
                  <motion.div
                    className="success"
                    initial={{ opacity: 0, scale: 0.86 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.45, type: "spring", stiffness: 220 }}
                  >
                    <svg width="40" height="40" viewBox="0 0 24 24" aria-hidden>
                      <path
                        fill="none"
                        stroke="#2d8a7a"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M20 6L9 17l-5-5"
                      />
                    </svg>
                    <span>Message sent — we will contact you soon.</span>
                  </motion.div>
                )}

                {result === "error" && (
                  <motion.div
                    className="error"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <span>Unable to send message. Try again later.</span>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        </form>
      </section>
    </main>
  );
}
