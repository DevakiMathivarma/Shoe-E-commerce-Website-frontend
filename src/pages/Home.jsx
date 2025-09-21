// src/pages/Home.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Carousel from "../components/Carousel";
import "../styles/carousel.css";
import "../styles/home-section.css"; 


// carousel images
import slide1 from "../assets/slide1.jpg";
import slide2 from "../assets/slide21.jpg";
import slide3 from "../assets/slide3.jpg";
import slide4 from "../assets/slide4.jpg";

// section images
import mensImg from "../assets/mens.png";
import womensImg from "../assets/womens.png";
import kidsImg from "../assets/kids.png";

// trending product images
import t1 from "../assets/trending1.png";
import t2 from "../assets/trending2.jpg";
import t3 from "../assets/trending3.jpg";
import t4 from "../assets/trending4.jpg";
import t5 from "../assets/trending5.jpg";
import t6 from "../assets/trending6.jpg";
import t7 from "../assets/trending7.jpg";
import t8 from "../assets/trending8.jpg";

const items = [
  { id: 1, img: t1, name: "Ophelia Womens Silver", short: "Diamante Heel", mrp: "₹ 2,299" },
  { id: 2, img: t2, name: "Billie Womens Silver", short: "Diamante Heel", mrp: "₹ 3,000" },
  { id: 3, img: t3, name: "Drew Womens Blush", short: "Slip On Shoe", mrp: "₹ 2,599" },
  { id: 4, img: t4, name: "Drew Womens Navy", short: "Slip On Shoe", mrp: "₹ 1,299" },
  { id: 5, img: t5, name: "Sport Runner Pro", short: "Running Shoe", mrp: "₹ 2,499" },
  { id: 6, img: t6, name: "Puma Crocs Brown", short: "Casual Slip", mrp: "₹ 1,799" },
  { id: 7, img: t7, name: "Toddler Daisy", short: "Kids Fun Sandal", mrp: "₹ 899" },
  { id: 8, img: t8, name: "Urban Trainer", short: "Comfort Sneaker", mrp: "₹ 1,999" },
];

const slides = [
  {
    src: slide1,
    alt: "Men's leather",
    caption: "Men’s wear high heel office shoe only 40% discount today only",
    captionPos: "right",
    captionTop: "20%",
    cta: { label: "Shop Now", href: "/collections/men" },
    ctaPos: "right",
    ctaTop: "65%",
  },
  {
    src: slide2,
    alt: "Kids shoes",
    caption: "Flat 50% Sale kids shoes",
    captionPos: "left",
    captionTop: "12%",
    cta: { label: "Shop Now", href: "/collections/kids" },
    ctaPos: "left",
    ctaTop: "65%",
  },
  {
    src: slide3,
    alt: "Blue heels",
    caption: "Womens High Heels — Flat 30% offer for your first order",
    captionPos: "right",
    captionTop: "16%",
    cta: { label: "Shop Now", href: "/collections/women" },
    ctaPos: "right",
    ctaTop: "68%",
  },
  {
    src: slide4,
    alt: "Red heels",
    caption: "Womens red color high heel for party — get a free gift",
    captionPos: "left",
    captionTop: "18%",
    cta: { label: "Shop Now", href: "/collections/women" },
    ctaPos: "left",
    ctaTop: "72%",
  },
];

export default function Home() {
  const navigate = useNavigate();

  const cardData = [
    { title: "Mens", img: mensImg, alt: "Mens collection", type: "Mens" },
    { title: "Womens", img: womensImg, alt: "Womens collection", type: "Womens" },
    { title: "Kids", img: kidsImg, alt: "Kids collection", type: "Kids" },
  ];

  // animations
  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.12 } },
  };
  const cardVariant = {
    hidden: { opacity: 0, y: 18, scale: 0.99 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: "easeOut" } },
  };

  return (
    <main>
      {/* Carousel */}
      <section style={{ padding: 12 }}>
        <Carousel images={slides} autoplay={4500} />
      </section>

      {/* Overview */}
      <section className="overview-section">
        <motion.h2 initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}>
          Overview
        </motion.h2>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.08 }}>
          "Explore our curated selection of high-quality shoes for every occasion. From durable athletic shoes designed
          for peak performance to stylish casual sneakers and elegant dress shoes, we offer a diverse range of footwear
          to suit your needs. Our user-friendly interface makes it easy to browse our collection and find the perfect
          pair, while detailed product descriptions and high-quality images ensure you make an informed decision. Join
          our community of style and discover your next favorite shoe!"
        </motion.p>
      </section>

      {/* What are you looking for */}
      <section className="looking-section">
        <motion.h3 initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6 }}>
          What are you looking for?
        </motion.h3>
        <motion.div className="looking-grid" variants={container} initial="hidden" animate="show">
          {cardData.map((c) => (
            <motion.button
              key={c.title}
              className="collection-card"
              onClick={() => navigate(`/products?type=${encodeURIComponent(c.type)}`)}
              variants={cardVariant}
              whileHover={{ scale: 1.03, y: -6 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="card-media">
                <motion.img src={c.img} alt={c.alt} initial={{ scale: 1.02 }} whileHover={{ scale: 1.06 }} transition={{ duration: 0.6 }} />
              </div>
              <div className="card-title">{c.title}</div>
            </motion.button>
          ))}
        </motion.div>
      </section>

      {/* New & Trending */}
      <h2 className="trending-title">New &amp; Trending</h2>
      <section className="trending-section">
        <div className="trending-inner container">
          
          <div className="trending-grid">
            {items.map((it) => (
              <motion.div key={it.id} className="flip-card" whileHover={{ scale: 1.02 }} transition={{ type: "spring", stiffness: 300, damping: 18 }}>
                <div className="flip-inner">
                  {/* front */}
                  <div className="flip-front">
                    <img src={it.img} alt={it.name} className="flip-img" />
                  </div>
                  {/* back */}
                  <div className="flip-back">
                    <div className="back-content">
                      <h4 className="back-name">{it.name}</h4>
                      <p className="back-short">{it.short}</p>
                      <p className="back-mrp">{it.mrp}</p>
                      <div className="back-cta-row">
                        <button className="cta-btn" onClick={() => navigate(`/products`)}>
                          Shop
                        </button>
                        <Link to="/products" className="cta-link">
                          View
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        
        </div>
      </section>
        <div className="view-all-wrap">
            <Link to="/products" className="view-all-btn">View all</Link>
          </div>
    </main>
  );
}
