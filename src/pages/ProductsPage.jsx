// src/pages/ProductsPage.jsx
import React, { useEffect, useState, useMemo, useContext } from "react";
import api from "../services/axios";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/ProductsPage.css";
import { CartContext } from "../contexts/CartContext";

const filterSections = [
  { name: "Style", options: ["New Arrivals", "Sandals", "Trainers", "Boots", "Slippers", "Canvas", "Summer Shop"] },
  { name: "Size", options: ["UK3", "UK4", "UK5", "UK6", "UK7"] },
  { name: "Brands", options: ["Becket", "Comfy Steps", "Kickers", "Lambretta", "Marvel", "Skechers", "Totes"] },
  { name: "Color", options: ["Black", "Blue", "Orange", "Green", "Brown", "White", "Yellow", "Red", "Grey"] },
];

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

// helper: normalize to lowercase
const normalize = (val) => (val ? String(val).trim().toLowerCase() : "");

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({});
  const [openSection, setOpenSection] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedColors, setSelectedColors] = useState({}); // productId -> chosen color
  const query = useQuery();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  // pagination state
  const PAGE_SIZE = 12; // show 12 products per page
  const [currentPage, setCurrentPage] = useState(1);

  const urlType = query.get("type") || "";
  const urlSubcategory = query.get("subcategory") || "";

  // sync URL params into filters
  useEffect(() => {
    setFilters(prev => {
      const next = { ...prev };
      if (urlType) next.type = urlType;
      else delete next.type;

      if (urlSubcategory) next.Style = urlSubcategory;
      else delete next.Style;

      return next;
    });
    setCurrentPage(1); // reset to first page on URL filter change
  }, [urlType, urlSubcategory]);

  const buildParams = () => {
    const params = {};
    if (filters.type) params.type = filters.type;
    if (filters.Style) params.subcategory = filters.Style; // send as subcategory (backend accepts both)
    if (filters.Size) params.size = filters.Size;
    if (filters.Brands) params.brand = filters.Brands;
    if (filters.Color) params.color = filters.Color;
    return params;
  };

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = buildParams();
        const res = await api.get("/products/", { params });
        const data = res.data || [];
        setProducts(Array.isArray(data) ? data : data.results || []);
        setCurrentPage(1); // reset to first page when product list changes
      } catch (err) {
        console.error(err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.type, filters.Style, filters.Size, filters.Brands, filters.Color]);

  const toggleFilter = (section, option) => {
    setFilters(prev => {
      const next = { ...prev };
      next[section] = prev[section] === option ? undefined : option;
      return next;
    });
    setCurrentPage(1);
  };

  const handleAddToCart = async (product) => {
    if (!localStorage.getItem("access_token")) {
      navigate("/auth");
      return;
    }
    try {
      const size = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes[0] : "";
      await addToCart({ product_id: product.id || product.pk || product.pk, size, quantity: 1 });
      window.alert("Product added to cart");
    } catch (err) {
      if (err.message === "NOT_AUTHENTICATED") {
        navigate("/auth");
      } else {
        console.error("Add to cart failed", err);
      }
    }
  };

  // Color map
  const COLOR_MAP = {
    black: "#000000",
    red: "#e23b3b",
    white: "#ffffff",
    brown: "#8b5a2b",
    orange: "#f05a24",
    green: "#2e8b57",
    blue: "#1e73be",
    grey: "#7d7d7d",
    yellow: "#f4c542",
    pink: "#e66b9a",
    default: "#cccccc"
  };

  const colorToHex = (color) => {
    if (!color) return COLOR_MAP.default;
    const key = String(color).trim().toLowerCase();
    if (key.startsWith("#") || key.startsWith("rgb")) return color;
    return COLOR_MAP[key] || COLOR_MAP.default;
  };

  const handleSwatchClick = (productId, color) => {
    setSelectedColors(prev => ({ ...prev, [productId]: color }));
  };

  // Pagination helpers (client-side)
  const totalItems = products.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));

  // ensure currentPage in range
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;
  const paginatedProducts = products.slice(startIndex, endIndex);

  const goToPage = (p) => {
    if (p < 1) p = 1;
    if (p > totalPages) p = totalPages;
    setCurrentPage(p);
    // smooth scroll to top of product grid (small UX nicety)
    const el = document.querySelector(".products-grid");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // small animation variants for pagination buttons
  const pageBtnVariants = {
    rest: { scale: 1, opacity: 1 },
    hover: { scale: 1.06 },
    active: { scale: 0.98 }
  };

  // styles used inline so no CSS file changes required for grid columns
  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)", // 4 per row
    gap: 18,
    justifyItems: "center", // center each product card within cell
    alignItems: "start"
  };

  const productCardStyle = {
    width: "100%",
    maxWidth: 300 // keeps cards consistent width while grid controls layout
  };

  return (
    <div className="products-page">
      <aside className="filters-panel">
        <h3>Filters ➝</h3>
        {filterSections.map((section, idx) => (
          <div key={idx} className="filter-section" data-name={section.name}>
            <div className="filter-header" onClick={() => setOpenSection(openSection === idx ? null : idx)}>
              <span>{section.name}</span>
              <span>{openSection === idx ? "▲" : "▼"}</span>
            </div>
            <AnimatePresence>
              {openSection === idx && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="filter-options"
                >
                  {section.options.map(opt => (
                    <div
                      key={opt}
                      className={`filter-option ${filters[section.name] === opt ? "active" : ""}`}
                      onClick={() => toggleFilter(section.name, opt)}
                    >
                      {opt}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </aside>

      <main className="products-grid">
        <div className="top-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div className="applied-filters">
            {filters.type && <span className="chip">Type: {filters.type}</span>}
            {filters.Style && <span className="chip">Style: {filters.Style}</span>}
            {filters.Size && <span className="chip">Size: {filters.Size}</span>}
            {filters.Brands && <span className="chip">Brand: {filters.Brands}</span>}
            {filters.Color && <span className="chip">Color: {filters.Color}</span>}
          </div>
          <div className="sortby">Sort by ▼</div>
        </div>

        {/* product grid area */}
        {loading ? (
          <div className="loading">Loading…</div>
        ) : paginatedProducts.length === 0 ? (
          <div className="empty-state">No products found.</div>
        ) : (
          <>
            <div style={gridStyle}>
              <AnimatePresence mode="wait">
                {paginatedProducts.map(p => {
                  const pid = p.pk || p.id;
                  const chosen = selectedColors[pid] || "white";
                  const tint = colorToHex(chosen);

                  const baseSwatches = ["white", "brown", "orange"];
                  const extraSwatches = Array.isArray(p.colors) ? p.colors.slice(0, 2) : [];
                  const swatches = [...baseSwatches, ...extraSwatches];

                  return (
                    <motion.div
                      key={pid}
                      className="product-card"
                      style={productCardStyle}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.28 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="img-wrap" style={{
                        position: "relative",
                        width: "100%",
                        height: 220,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                        borderRadius: 8,
                        background: "#fff",
                        border: "1px solid rgba(0,0,0,0.04)"
                      }}>
                        <img
                          src={p.main_image || p.mainImage || "/assets/placeholder.png"}
                          alt={p.name}
                          className="product-img"
                          loading="lazy"
                          style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", display: "block", cursor: "pointer" }}
                          onClick={() => {
                            const pidNav = p.id || p.pk;
                            navigate(`/product/${pidNav}`, { state: { product: p } });
                          }}
                        />
                        <div
                          className="img-tint"
                          style={{
                            position: "absolute",
                            inset: 0,
                            pointerEvents: "none",
                            mixBlendMode: "multiply",
                            backgroundColor: tint,
                            opacity: chosen ? 0.36 : 0
                          }}
                          aria-hidden="true"
                        />
                      </div>

                      <h4 style={{ margin: "12px 0 6px" }}>{p.name}</h4>
                      <p className="short" style={{ margin: 0 }}>{p.short_description}</p>
                      <div className="stars" style={{ marginTop: 8 }}>{"⭐".repeat(Math.round(p.average_rating || 4))}</div>
                      <p className="price" style={{ marginTop: 8 }}>₹{p.mrp}</p>

                      <div className="colors-swatch-row" style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontSize: 13, color: "#333" }}>
                        <span style={{ minWidth: 44, fontWeight: 700 }}>Color</span>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          {swatches.map(c => {
                            const hex = colorToHex(c);
                            const active = String(chosen).toLowerCase() === String(c).toLowerCase();
                            return (
                              <button
                                key={c}
                                className={`color-swatch ${active ? "active" : ""}`}
                                onClick={() => handleSwatchClick(pid, c)}
                                style={{
                                  width: 22, height: 22, borderRadius: 6, border: "2px solid #ddd",
                                  boxSizing: "border-box", cursor: "pointer", padding: 0,
                                  background: hex, borderColor: active ? "#222" : "#ddd",
                                  transform: active ? "scale(1.18)" : "scale(1)", boxShadow: active ? "0 6px 18px rgba(0,0,0,0.12)" : "none"
                                }}
                                title={c}
                                aria-pressed={active}
                              />
                            );
                          })}
                        </div>
                      </div>

                      <div className="actions" style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
                        <button className="buy-btn" onClick={() => {
                          if (!localStorage.getItem("access_token")) navigate("/auth");
                          else navigate("/checkout", { state: { fromProduct: p } });
                        }}>Buy</button>

                        <button className="cart-btn" onClick={() => handleAddToCart(p)}>Add to Cart</button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Pagination controls */}
            <div style={{ marginTop: 22, display: "flex", justifyContent: "center", alignItems: "center", gap: 8 }}>
              <motion.button
                onClick={() => goToPage(1)}
                whileHover="hover"
                variants={pageBtnVariants}
                disabled={currentPage === 1}
                style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #ddd", background: "#fff", cursor: currentPage === 1 ? "not-allowed" : "pointer" }}
              >
                First
              </motion.button>

              <motion.button
                onClick={() => goToPage(currentPage - 1)}
                whileHover="hover"
                variants={pageBtnVariants}
                disabled={currentPage === 1}
                style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #ddd", background: "#fff", cursor: currentPage === 1 ? "not-allowed" : "pointer" }}
              >
                Prev
              </motion.button>

              {/* show up to 7 page numbers around current page */}
              {Array.from({ length: totalPages }).map((_, i) => {
                const pageNum = i + 1;
                // show condensed range if many pages
                const showAll = totalPages <= 9;
                const withinWindow = Math.abs(pageNum - currentPage) <= 3;
                const nearEdges = pageNum <= 2 || pageNum >= totalPages - 1;
                if (!showAll && !(withinWindow || nearEdges)) {
                  // skip rendering (for brevity) but show ellipsis at appropriate places
                  if (pageNum === 3 && currentPage > 6) {
                    return <span key={pageNum} style={{ padding: "6px 8px" }}>…</span>;
                  }
                  if (pageNum === totalPages - 2 && currentPage < totalPages - 5) {
                    return <span key={pageNum} style={{ padding: "6px 8px" }}>…</span>;
                  }
                  return null;
                }
                return (
                  <motion.button
                    key={pageNum}
                    onClick={() => goToPage(pageNum)}
                    whileHover="hover"
                    animate={currentPage === pageNum ? { scale: 1.04 } : { scale: 1 }}
                    style={{
                      padding: "8px 10px",
                      borderRadius: 6,
                      border: currentPage === pageNum ? "2px solid var(--teal, #274C49)" : "1px solid #ddd",
                      background: currentPage === pageNum ? "rgba(39,76,73,0.08)" : "#fff",
                      cursor: "pointer",
                      minWidth: 40,
                    }}
                  >
                    {pageNum}
                  </motion.button>
                );
              })}

              <motion.button
                onClick={() => goToPage(currentPage + 1)}
                whileHover="hover"
                variants={pageBtnVariants}
                disabled={currentPage === totalPages}
                style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #ddd", background: "#fff", cursor: currentPage === totalPages ? "not-allowed" : "pointer" }}
              >
                Next
              </motion.button>

              <motion.button
                onClick={() => goToPage(totalPages)}
                whileHover="hover"
                variants={pageBtnVariants}
                disabled={currentPage === totalPages}
                style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #ddd", background: "#fff", cursor: currentPage === totalPages ? "not-allowed" : "pointer" }}
              >
                Last
              </motion.button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
