import React, { useEffect, useRef, useState } from "react";
import "../styles/carousel.css";

/**
 * More robust carousel:
 * - translates using pixel width of viewport (avoids % rounding)
 * - uses image.src as React key
 * - logs active slide to console for debugging
 */
export default function Carousel({ images = [], autoplay = 4500, startIndex = 0 }) {
  const viewportRef = useRef(null);
  const stripRef = useRef(null);
  const timerRef = useRef(null);
  const [index, setIndex] = useState(Math.max(0, Math.min(startIndex, images.length - 1)));
  const [isPaused, setIsPaused] = useState(false);
  const [slideW, setSlideW] = useState(0);
  const [loadedCount, setLoadedCount] = useState(0);

  // compute slide width (px)
  useEffect(() => {
    function update() {
      const w = viewportRef.current?.clientWidth || 0;
      setSlideW(w);
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // autoplay
  useEffect(() => {
    if (!autoplay || isPaused || images.length <= 1) return;
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setIndex(i => (i + 1) % images.length);
    }, autoplay);
    return () => clearInterval(timerRef.current);
  }, [autoplay, isPaused, images.length]);

  // ensure we log and update transform when index or slideW changes
  useEffect(() => {
    // debug: log which slide is active and its src
    console.log("[Carousel] active index:", index, "src:", images[index]?.src);
    // translate using px
    if (stripRef.current) {
      stripRef.current.style.transform = `translateX(-${index * slideW}px)`;
    }
  }, [index, slideW, images]);

  // preload images (helps avoid flash)
  useEffect(() => {
    if (!images || !images.length) return;
    let cancelled = false;
    let count = 0;
    images.forEach((img) => {
      const i = new Image();
      i.onload = () => {
        if (cancelled) return;
        count++;
        setLoadedCount(count);
      };
      i.onerror = () => {
        if (cancelled) return;
        count++;
        setLoadedCount(count);
      };
      i.src = img.src;
    });
    return () => { cancelled = true; };
  }, [images]);

  // touch handlers
  const touchStart = useRef(null);
  function onTouchStart(e) { touchStart.current = e.touches[0].clientX; setIsPaused(true); }
  function onTouchMove(e) {
    if (touchStart.current == null) return;
    const dx = e.touches[0].clientX - touchStart.current;
    // small drag threshold; do not change index here — we keep it simple
  }
  function onTouchEnd(e) {
    if (touchStart.current == null) return setIsPaused(false);
    const dx = (e.changedTouches?.[0]?.clientX || 0) - touchStart.current;
    if (Math.abs(dx) > 40) {
      if (dx > 0) setIndex(i => (i - 1 + images.length) % images.length);
      else setIndex(i => (i + 1) % images.length);
    }
    touchStart.current = null;
    setIsPaused(false);
  }

  function go(i) {
    if (!images.length) return;
    setIndex(((i % images.length) + images.length) % images.length);
  }
  function next() { go(index + 1); }
  function prev() { go(index - 1); }

  // If images haven't loaded yet, set strip width but hide overflow visually to reduce flicker
  const allLoaded = loadedCount >= images.length;

  return (
    <div
      className="carousel-root"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className="carousel-viewport"
        ref={viewportRef}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="carousel-strip"
          ref={stripRef}
          style={{
            width: `${images.length * slideW}px`,
            transition: allLoaded ? "transform 480ms cubic-bezier(.2,.8,.2,1)" : "none",
            transform: `translateX(-${index * slideW}px)`,
          }}
        >
          {images.map((it, i) => (
            <div
              key={it.src || i}
              className="carousel-slide"
              style={{ width: slideW || "100%" }}
              aria-hidden={i !== index}
            >
              <img src={it.src} alt={it.alt || `Slide ${i + 1}`} className="carousel-img" />
            </div>
          ))}
        </div>
      </div>

      {/* overlay content: caption/cta/dots */}
      <div className="carousel-overlay">
        {/* caption */}
        {images[index]?.caption && (
          <div
            className={`carousel-caption ${images[index].captionPos === "left" ? "caption-left" : "caption-right"}`}
            style={{
              top: images[index].captionTop ?? "20%",
              right: images[index].captionPos === "right" ? images[index].captionRight ?? "6%" : undefined,
              left: images[index].captionPos === "left" ? images[index].captionLeft ?? "6%" : undefined,
            }}
          >
            <div className="caption-inner">{images[index].caption}</div>
          </div>
        )}

        {/* CTA */}
        {images[index]?.cta && (
          <div
            className={`carousel-cta-wrap ${images[index].ctaPos === "left" ? "cta-left" : "cta-right"}`}
            style={{
              top: images[index].ctaTop ?? "70%",
              right: images[index].ctaPos === "right" ? images[index].ctaRight ?? "6%" : undefined,
              left: images[index].ctaPos === "left" ? images[index].ctaLeft ?? "6%" : undefined,
            }}
          >
            <a className="carousel-cta" href={images[index].cta.href || "#"}>{images[index].cta.label || "Shop Now"}</a>
          </div>
        )}

        {/* dots */}
        <div className="carousel-dots">
          {images.map((_, i) => (
            <button key={i} className={`dot ${i === index ? "dot-active" : ""}`} onClick={() => go(i)} aria-label={`Go to slide ${i + 1}`} />
          ))}
        </div>
      </div>

      {/* arrows */}
      <button className="carousel-arrow prev" onClick={prev} aria-label="Previous slide">‹</button>
      <button className="carousel-arrow next" onClick={next} aria-label="Next slide">›</button>
    </div>
  );
}
