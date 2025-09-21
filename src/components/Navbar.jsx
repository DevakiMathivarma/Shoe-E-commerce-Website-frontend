// src/components/Navbar.jsx
import React, { useState, useRef, useEffect, useContext } from "react";
import "./Navbar.css";
import { FiSearch, FiShoppingCart, FiMenu, FiX } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { CartContext } from "../contexts/CartContext"; // adjust path if needed

const logoSrc = "/assets/logo.jpg";

const menus = {
  Womens: [
    ["New Arrivals", "View all"],
    ["Sandals", "Flip Flop", "Mule", "Slider", "Sport"],
    ["Trainers", "Chunky", "Lace up", "Slip on"],
    ["Canvas", "Lace up", "Slip on"],
    ["Boots", "Ankle", "Chelsea", "Pull on"],
  ],
  Mens: [
    ["New Arrivals", "View all"],
    ["Sandals", "Flip Flop", "Slide"],
    ["Trainers", "Running", "Casual"],
    ["Shoes", "Brogue", "Loafer", "Oxford"],
    ["Boots", "Ankle", "Pull on"],
  ],
  Kids: [
    ["Girls", "View all", "Sandals", "Trainers"],
    ["Boys", "View all", "Trainers", "Boots"],
    ["School Shoes", "Sneakers"],
    ["Safety Footwear", "View all"],
  ],
  Brands: [
    ["A - D", "Barbie", "Crocs", "Dunlop"],
    ["E - L", "EarthWorks", "Lunar"],
    ["M - R", "Marco", "Regatta"],
    ["S - Z", "Skechers", "Walkright"],
  ],
  Offers: [["SAVE", "Two pairs for thousand", "Clearance Outlet", "View all offers"]],
};

export default function Navbar() {
  const [open, setOpen] = useState(false); // mobile drawer toggle
  const [active, setActive] = useState(null); // which category is currently active (hover/focus)
  const openTimerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const categoriesRef = useRef(null); // ref for categories container
  const navigate = useNavigate();

  // cart context (optional) - fallback to 0
  const cartCtx = useContext(CartContext);
  const cartCount = (cartCtx && cartCtx.cart && cartCtx.cart.total_items) ? cartCtx.cart.total_items : 0;

  useEffect(() => {
    return () => {
      clearTimeout(openTimerRef.current);
      clearTimeout(closeTimerRef.current);
    };
  }, []);

  // small delay to open/close to prevent flicker between hover/focus
  function handleEnter(key) {
    clearTimeout(closeTimerRef.current);
    openTimerRef.current = setTimeout(() => setActive(key), 90);
  }
  function handleLeave() {
    clearTimeout(openTimerRef.current);
    closeTimerRef.current = setTimeout(() => setActive(null), 120);
  }

  const dropdownMotion = {
    initial: { opacity: 0, y: -6 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -6 },
  };

  return (
    <header className="site-header" role="banner">
      {/* TOPBAR */}
      <div className="topbar">
        <div className="container topbar-inner">
          <div className="left">
            <Link to="/" className="logo-link" aria-label="StepUp home">
              <img src={logoSrc} alt="StepUp logo" className="logo" />
            </Link>

            <div className="search-pill" role="search" aria-label="Site search">
              <FiSearch className="search-icon" />
              <input className="search-input" placeholder="Search here" aria-label="Search products" />
            </div>
          </div>

          <nav className="right" role="navigation" aria-label="Top navigation">
            <ul className="nav-links">
              <li><NavLink to="/" end className={({ isActive }) => (isActive ? "nav-active" : "")}>Home</NavLink></li>
              <li><NavLink to="/about" className={({ isActive }) => (isActive ? "nav-active" : "")}>About Us</NavLink></li>
              <li><NavLink to="/contact" className={({ isActive }) => (isActive ? "nav-active" : "")}>Contact Us</NavLink></li>
              <li><NavLink to="/auth" className={({ isActive }) => (isActive ? "nav-active" : "")}>Log in</NavLink></li>
            </ul>

            <div
              className="cart-wrap"
              aria-hidden="false"
              role="button"
              tabIndex={0}
              onClick={() => navigate("/cart")}
              onKeyDown={(e) => { if (e.key === "Enter") navigate("/cart"); }}
              title="View cart"
            >
              <FiShoppingCart className="cart-icon" />
              <span className="cart-badge" aria-live="polite">{cartCount || 0}</span>
            </div>

            <button className="mobile-menu-btn" onClick={() => setOpen(s => !s)} aria-label="Toggle menu">
              {open ? <FiX /> : <FiMenu />}
            </button>
          </nav>
        </div>
      </div>

      {/* thin hr + title + divider */}
      <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, ease: "easeOut" }} className="thin-hr" />

      <div className="title-block">
        <motion.h1 initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.08 }} className="site-title">
          StepUp.in
        </motion.h1>

        <motion.div className="middle-divider" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.1 }}>
       
        </motion.div>
      </div>

      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.7, delay: 0.15 }} className="thin-hr" />

      {/* CATEGORIES row (single centralized mega-dropdown rendered outside of list items) */}
      <nav
        className="categories"
        onMouseLeave={handleLeave}
        aria-label="Product categories"
        ref={categoriesRef}
      >
        <ul className="categories-list" role="menubar" aria-label="Categories list">
          {Object.keys(menus).map((c, i) => (
            <li
              key={c}
              className="category-item"
              onMouseEnter={() => handleEnter(c)}
              onFocus={() => handleEnter(c)}
              onBlur={() => handleLeave()}
              role="none"
            >
              <Link to={`/products?type=${encodeURIComponent(c)}`} className="category-link" role="menuitem" tabIndex={0}>
                <span className={active === c ? "cat-active" : ""}>{c}</span>
              </Link>
              <motion.span className="category-underline" layoutId={`underline-${i}`} />
            </li>
          ))}
        </ul>

        {/* centralized dropdown: rendered once and centered */}
        <AnimatePresence>
          {active && (
            <motion.div
              className="mega-dropdown"
              variants={dropdownMotion}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.18, ease: "easeOut" }}
              role="region"
              aria-label={`${active} menu`}
              onMouseEnter={() => clearTimeout(closeTimerRef.current)}
              onMouseLeave={handleLeave}
            >
              <div className="mega-inner">
                <div className="mega-header" aria-hidden>
                  <h3>{active}</h3>
                  <p>Explore top picks, collections and offers</p>
                </div>

                <div className="mega-grid">
                  {menus[active].map((col, idx) => (
                    <div key={idx} className="mega-col" aria-label={col[0]}>
                      <div className="col-title">{col[0]}</div>
                      <ul className="mega-links" role="list">
                        {col.slice(1).map((linkText, j) => {
                          const to = `/products?type=${encodeURIComponent(active)}&subcategory=${encodeURIComponent(linkText)}`;
                          return (
                            <li key={j} role="none">
                              <Link to={to} className="mega-link" onClick={() => setActive(null)}>
                                {linkText}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="mega-thumbs" aria-hidden>
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <Link key={idx} to={`/products?type=${encodeURIComponent(active)}`} className="thumb-link" onClick={() => setActive(null)}>
                      <div className="thumb-card">
                        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#777", fontSize: 14 }}>
                          {active} preview
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <div className="thin-hr bottom-hr" />

      {/* MOBILE drawer */}
      <AnimatePresence>
        {open && (
          <motion.div className="mobile-drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 260, damping: 28 }}>
            <div className="mobile-drawer-inner">
              <button className="close-btn" onClick={() => setOpen(false)} aria-label="Close menu"><FiX /></button>
              <ul className="mobile-links" role="menu">
                {Object.keys(menus).map(key => (
                  <li key={key} role="none">
                    <Link to={`/products?type=${encodeURIComponent(key)}`} onClick={() => setOpen(false)} role="menuitem">{key}</Link>
                  </li>
                ))}
                <li><Link to="/about" onClick={() => setOpen(false)}>About Us</Link></li>
                <li><Link to="/contact" onClick={() => setOpen(false)}>Contact Us</Link></li>
                <li><Link to="/auth" onClick={() => setOpen(false)}>Log in</Link></li>
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
