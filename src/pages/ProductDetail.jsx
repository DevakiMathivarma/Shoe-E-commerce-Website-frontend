// src/pages/ProductDetail.jsx
import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import "../styles/ProductDetail.css";
import { CartContext } from "../contexts/CartContext";
import api from "../services/axios";

// helpers
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const sampleReviews = [
  "Very pleased with the super fast delivery and packaging. Shoes are very good quality and superb.",
  "Comfortable and stylish. True to size, impressive build quality.",
  "Great value for money. Looks even better in person.",
  "Nice finish and comfortable sole. Will buy again.",
];

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart } = useContext(CartContext);

  // try to use product passed via navigation state
  const initialStateProduct = location?.state?.product ?? null;

  const fallbackProduct = {
    id: id || "demo-1",
    name: "Comfy Steps",
    short_description: "Harlan Mens Tan Boat Shoe",
    mrp: 2799,
    average_rating: 4.5,
    reviews_count: 316,
    colors: ["tan", "black", "red"],
    images: [
      "/assets/product/shot1.jpg",
      "/assets/product/shot2.jpg",
      "/assets/product/shot3.jpg",
      "/assets/product/shot4.jpg",
      "/assets/product/shot5.jpg",
      "/assets/product/shot6.jpg",
    ],
    long_description: `The Harlan men's boat shoes from Comfy Steps are perfect for your casual summer outings. Featuring a tan upper with navy blue accents and intricate white stitching, these shoes offer a trendy look. The twin elasticated gussets and lace-up fastening ensures a quick and secure fit, while the gripped outsole provides stability and security.`,
    sizes: ["41", "42", "43", "44", "45"],
  };

  const [product, setProduct] = useState(() => ({ ...fallbackProduct, ...(initialStateProduct || {}) }));
  const [mainIndex, setMainIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [selectedColor, setSelectedColor] = useState("white");
  const [spinKey, setSpinKey] = useState(0);
  const [reviews, setReviews] = useState([]);

  // fetch product if not provided via route state
  useEffect(() => {
    let cancelled = false;

    const apply = (data) => {
      if (!data) return;
      const safe = {
        ...fallbackProduct,
        ...data,
        images: Array.isArray(data.images)
          ? data.images
          : data.main_image
            ? [data.main_image]
            : fallbackProduct.images,
        sizes: Array.isArray(data.sizes) ? data.sizes : fallbackProduct.sizes,
        colors: Array.isArray(data.colors) ? data.colors : fallbackProduct.colors,
      };
      if (!cancelled) {
        setProduct(safe);
        setSelectedSize(safe.sizes?.[0] ?? "");
        // clamp mainIndex
        setMainIndex(0);
      }
    };

    const run = async () => {
      if (initialStateProduct) {
        apply(initialStateProduct);
        return;
      }
      if (!id) return;
      try {
        const res = await api.get(`/products/${id}/`);
        if (!cancelled && res?.data) apply(res.data);
      } catch (err) {
        // fallback stays
      }
    };

    run();

    // generate sample reviews
    const r = [
      {
        reviewer: "Beverley",
        from: "Weymouth",
        title: "Super Looking",
        overall: randomInt(4, 5),
        fit: 5,
        comfort: 5,
        value: 5,
        quality: 5,
        text: sampleReviews[randomInt(0, sampleReviews.length - 1)],
      },
      {
        reviewer: "John",
        from: "Birmingham",
        title: "Very pleased",
        overall: randomInt(4, 5),
        fit: 4,
        comfort: 4,
        value: 4,
        quality: 4,
        text: sampleReviews[randomInt(0, sampleReviews.length - 1)],
      },
    ];
    setReviews(r);

    return () => { cancelled = true; };
  }, [id, initialStateProduct]);

  // keep mainIndex in range when product.images changes
  useEffect(() => {
    const imgs = Array.isArray(product.images) ? product.images : [];
    if (imgs.length === 0) {
      setMainIndex(0);
      return;
    }
    if (mainIndex >= imgs.length) setMainIndex(0);
  }, [product.images, mainIndex]);

  // animate spin on color change
  useEffect(() => {
    setSpinKey(k => k + 1);
  }, [selectedColor]);

  const handleThumbnailClick = (originalIndex) => {
    setMainIndex(originalIndex);
  };

  const handleAddToCart = async () => {
    try {
      await addToCart({
        product_id: product.id,
        size: selectedSize,
        quantity,
      });
      window.alert("Product added to cart");
    } catch (err) {
      if (err?.message === "NOT_AUTHENTICATED") navigate("/auth");
      else window.alert("Could not add to cart");
    }
  };

  const handleBuyNow = () => {
    if (!localStorage.getItem("access_token")) {
      navigate("/auth");
      return;
    }
    navigate("/checkout", { state: { fromProduct: product, size: selectedSize, quantity, color: selectedColor } });
  };

  const COLOR_MAP = {
    white: "#ffffff",
    brown: "#8b5a2b",
    orange: "#f05a24",
    tan: "#c18f62",
    black: "#000000",
    red: "#e23b3b",
    default: "#ffffff",
  };

  const tintColor = COLOR_MAP[selectedColor] || COLOR_MAP.default;

  const thumbVariants = {
    rest: { scale: 1, rotate: -3, opacity: 0.95 },
    hover: { scale: 1.06, rotate: 0, y: -6, opacity: 1 },
    tapped: { scale: 0.98, rotate: -1 },
  };

  const mainVariants = {
    initial: { opacity: 0, rotateY: -18, scale: 0.98 },
    animate: { opacity: 1, rotateY: 0, scale: 1, transition: { duration: 0.6, ease: "easeOut" } },
  };

  // helper to get image safely
  const getImage = (prod, idx) => {
    if (Array.isArray(prod.images) && prod.images.length > 0) {
      return prod.images[idx] ?? prod.images[0];
    }
    if (prod.main_image) return prod.main_image;
    if (prod.mainImage) return prod.mainImage;
    return "/assets/placeholder.png";
  };

  // Prepare thumbnails: exclude current mainIndex, then show up to 5 thumbnails.
  // Keep mapping to original indices so clicking sets correct main.
  const allImages = Array.isArray(product.thumb_images) ? product.thumb_images : (product.thumb_images ? [product.thumb_images] : []);
  
  const thumbnailList = allImages
    .map((img, idx) => ({ img, idx }))
    .filter(item => item.idx !== mainIndex) // exclude main image
    .slice(0, 5); // ensure 5 thumbnails
  return (
    <div className="pd-root">
      <div className="pd-inner">
        {/* LEFT: gallery + details + reviews */}
        <div className="pd-left">
          <div className="pd-grid">
            {/* MAIN IMAGE */}
            <div className="tile tile-main">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${mainIndex}-${spinKey}`}
                  className="main-image-wrap"
                  initial="initial"
                  animate="animate"
                  exit="initial"
                >
                  <motion.img
                    src={ getImage(product, mainIndex) }
                    alt={product.name}
                    className="main-image"
                    variants={mainVariants}
                    animate={["animate"]}
                    whileHover={{ scale: 1.02, rotateY: 6 }}
                    transition={{ type: "spring", stiffness: 140, damping: 14 }}
                    style={{ transformStyle: "preserve-3d" }}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowRight") setMainIndex(i => (i + 1) % (allImages.length || 1));
                      if (e.key === "ArrowLeft") setMainIndex(i => (i - 1 + (allImages.length || 1)) % (allImages.length || 1));
                    }}
                  />
                  <motion.div
                    className="main-tint"
                    animate={{ backgroundColor: tintColor, opacity: selectedColor && selectedColor !== "white" ? 0.28 : 0 }}
                    transition={{ duration: 0.45 }}
                    aria-hidden
                  />
                </motion.div>
              </AnimatePresence>
            </div>

           {thumbnailList.map((img, idx) => (
  <motion.div
    key={`${img}-${idx}`}
    className={`tile tile-thumb ${idx === mainIndex ? "active-thumb" : ""}`}
    onClick={() => handleThumbnailClick(idx)}
    variants={thumbVariants}
    initial="rest"
    whileHover="hover"
    whileTap="tapped"
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === "Enter" || e.key === " ") handleThumbnailClick(idx);
    }}
  >
    <motion.img src={img} alt={`thumb-${idx}`} className="thumb-image" />
  </motion.div>
))}

          </div>

          <div className="pd-left-bottom">
            <h3>Product Details</h3>
            <p>{product.long_description}</p>
          </div>

          {/* REVIEWS */}
          <div className="reviews-wrapper">
            {reviews.map((r, i) => (
              <div className="review-card" key={i}>
                <div className="review-left">
                  <div className="avatar">{r.reviewer.charAt(0)}</div>
                  <div className="rev-meta">
                    <div className="rev-name">Reviewed by {r.reviewer}</div>
                    <div className="rev-from">From: {r.from}</div>
                  </div>
                </div>

                <div className="review-body">
                  <div className="rev-title">{r.title}</div>
                  <div className="rev-stars">
                    {"⭐".repeat(r.overall)} <span className="rev-count">Overall rating</span>
                  </div>

                  <div className="rev-grid">
                    <div className="rev-col">
                      <div>Fit</div>
                      <div className="stars-small">{"⭐".repeat(r.fit)}</div>
                      <div>Comfort</div>
                      <div className="stars-small">{"⭐".repeat(r.comfort)}</div>
                    </div>
                    <div className="rev-col">
                      <div>Value for Money</div>
                      <div className="stars-small">{"⭐".repeat(r.value)}</div>
                      <div>Quality</div>
                      <div className="stars-small">{"⭐".repeat(r.quality)}</div>
                    </div>
                    <div className="rev-text">{r.text}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: product info & actions */}
        <div className="pd-right">
          <div className="product-info">
            <h1 className="pd-name">{product.name}</h1>
            <div className="pd-short">{product.short_description}</div>
            <div className="pd-mrp">MRP ₹{product.mrp}</div>

            <div className="pd-rating">
              <div className="stars-large">{"⭐".repeat(Math.round(product.average_rating || 4))}</div>
              <div className="rev-summary">{product.average_rating} / {randomInt(1, 9999)} reviews</div>
            </div>

            <div className="sep" />
            <div className="section">
              <div className="section-title">Color</div>
              <div className="swatch-row">
                {["white", "brown", "orange", ...(product.colors || [])].slice(0, 5).map((c) => {
                  const hex = (COLOR_MAP[c] || "#ccc");
                  const active = selectedColor === c || (c === "white" && selectedColor === "white");
                  return (
                    <button
                      key={c}
                      className={`swatch ${active ? "active" : ""}`}
                      style={{ backgroundColor: hex }}
                      onClick={() => setSelectedColor(c)}
                      title={c}
                    />
                  );
                })}
              </div>
            </div>

            <div className="sep" />

            <div className="section">
              <div className="section-title">Shoe Size</div>
              <div className="sizes-row">
                {(product.sizes || []).map(sz => (
                  <button
                    key={sz}
                    className={`size-btn ${selectedSize === sz ? "selected" : ""}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="sep" />

            <div className="section">
              <div className="section-title">Quantity</div>
              <div className="qty-row">
                <button className="qty-btn" onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                <div className="qty-number">{quantity}</div>
                <button className="qty-btn" onClick={() => setQuantity(q => q + 1)}>+</button>
              </div>
            </div>

            <div className="sep" style={{ marginBottom: 18 }} />

            <div className="actions-vertical">
              <button className="add-cart" onClick={handleAddToCart}>Add to Cart</button>

              <button className="buy-now" onClick={handleBuyNow}>
                Buy Now
                <span className="pay-icons">
                  <img src="/assets/pay/gpay.svg" alt="gpay" />
                  <img src="/assets/pay/paypal.svg" alt="paypal" />
                </span>
              </button>

              <div className="secure-strip">
                <img src="/assets/secure-strip.png" alt="secure" />
              </div>

              <div className="whatsapp-box" onClick={() => window.open("https://wa.me/919999999999", "_blank")}>
                <img src="/assets/whatsapp.svg" alt="wa" /> Unsure about your size? Let's connect
              </div>
            </div>

            <div className="sep" />

            <div className="pd-details">
              <h3>Product Details</h3>
              <p>{product.long_description}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
