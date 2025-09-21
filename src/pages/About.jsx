// src/pages/About.jsx
import React from "react";
import { motion } from "framer-motion";
import "../styles/about.css";

// Put your images in src/assets/ and adjust file names if needed
import centerImg from "../assets/polished_shoes.jpg";
import rightImg from "../assets/about1.jpg";

export default function About() {
  return (
    <main className="about-page">
      <section className="about-hero container">
        {/* LEFT COLUMN: text + centered circular image */}
        <motion.div
          className="hero-left"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <h2 className="heading">About StepUp</h2>

          <p className="lead">
            StepUp is India’s largest sports and athleisure footwear brand.
            Incorporated in 2006, StepUp Activewear is one of the leading
            players in organized sports & casual footwear. Since 2016, the
            flagship brand “StepUp” has been the largest sports and athleisure
            footwear brand in India — offering trend-led designs and honest
            pricing across a wide range of styles.
          </p>

          <h3 className="subheading">Our Mission</h3>
          <p className="lead small">
            At StepUp we craft shoes with care for everyone — men, women and
            kids — with an equal attention to detail. We design shoes that
            speak for themselves: quality, trendy looks and comfort at
            affordable prices. Our mission is to make shoes that empower your
            everyday performance and style.
          </p>

          {/* Center circular image */}
          <motion.div
            className="center-circle-wrap"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.25, ease: "backOut" }}
            whileHover={{ scale: 1.03 }}
          >
            <img src={centerImg} alt="StepUp shoe" className="center-circle" />
          </motion.div>
        </motion.div>

        {/* RIGHT COLUMN: half/offset circular image */}
        <motion.div
          className="hero-right"
          initial={{ opacity: 0, x: 30, scale: 0.98 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15 }}
        >
          {/* the visible circular block is implemented as an inner element allowing background-image usage */}
          <motion.div
            className="right-circle"
            style={{ backgroundImage: `url(${rightImg})` }}
            whileHover={{ scale: 1.02, rotate: -2 }}
            transition={{ type: "spring", stiffness: 120 }}
            aria-hidden="true"
          />
        </motion.div>
      </section>

      {/* Thin divider */}
      <div className="section-divider" />

      {/* FEATURES row: 3 columns */}
      <section className="features container">
        {[
          {
            title: "Simplicity In Design",
            text:
              "No flashy logos. Just the world’s most comfortable shoes — naturally and designed practically.",
          },
          {
            title: "Confidence in Comfort",
            text:
              "Try our shoes for 30 days — walk, run, jump. If you're not satisfied, we'll take them back — no questions asked.",
          },
          {
            title: "Made from Nature",
            text:
              "We favor mother nature’s materials where possible — sustainable choices matter to us and our future.",
          },
        ].map((f, i) => (
          <motion.article
            key={f.title}
            className="feature-card"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.12 * i }}
            whileHover={{ y: -8, boxShadow: "0 18px 40px rgba(34,34,34,0.12)" }}
          >
            <h4>{f.title}</h4>
            <p>{f.text}</p>
          </motion.article>
        ))}
      </section>
    </main>
  );
}
