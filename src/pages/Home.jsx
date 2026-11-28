import React, { useState, useRef, useEffect, Suspense } from "react";
import { Link } from "react-router-dom";
import "./Home.css";
import { products } from "../data/products";
import ProductCard from "../components/ProductCard";
import { Canvas } from "@react-three/fiber";
import BottleModel from "../components/BottleModel";
import { ScentJourney } from "../components/ScentPyramid";

export default function Home({ addToCart }) {
  const [hoveredBottle, setHoveredBottle] = useState(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

const handleAnimaticMouseMove = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width - 0.5) * 18;
  const y = ((e.clientY - rect.top) / rect.height - 0.5) * -18;
  setTilt({ x, y });
};

const handleAnimaticMouseLeave = () => {
  setTilt({ x: 0, y: 0 });
};

useEffect(() => {
  const els = document.querySelectorAll(".gz-animatic-reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.15 }
  );
  els.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}, []);
  const [muted, setMuted] = useState(true);
  const videoRef = useRef(null);

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !muted;
      setMuted(!muted);
    }
  };

  return (
    <div>
      {/* Full-Screen Luxury Animation Video Hero */}
<section className="gz-hero">
  <img
    src="/images/black-hover.webp"
    alt="Gazran Fragrances Atelier"
    className="gz-hero-bg-img"
  />
      

        {/* Cinematic Overlay & Ambient Gold Glow */}
        <div className="gz-hero-overlay" />
        <div className="gz-hero-glow" />

        {/* Center GAZRAN FRAGRANCES Animated Branding */}
        <div className="gz-hero-content">
          <p className="gz-hero-kicker">Extrait de Parfum • Artisanal Atelier</p>
          <h1 className="gz-hero-title">GAZRAN FRAGRANCES</h1>
          <p className="gz-hero-subtitle">
            Crafted with rare botanicals, aged oud, and pure aromatic oils — discover a signature scent designed to linger in memory.
          </p>

          <div className="gz-hero-actions">
            <Link to="/shop" className="gz-btn-gold">
              Explore Collection
            </Link>
            <Link to="/checkout" className="gz-btn-outline">
              Boutique Pickup
            </Link>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="gz-scroll-cue">
          <span>Scroll</span>
          <div className="gz-scroll-line" />
        </div>

        {/* Sound Control */}
        <button onClick={toggleMute} className="gz-sound-btn">
          {muted ? "🔇 Unmute" : "🔊 Mute"}
        </button>
      </section>

      {/* Luxury Intro Section */}
      <section className="gz-brand-banner">
        <h2>The Art of Fine Perfumery</h2>
        <p>
          Every bottle of Gazran Fragrances is macerated in small batches to achieve exceptional projection and longevity. Reserve online and experience personalized pickup at our Singapore boutique.
        </p>
      </section>
      {/* Signature Collection Section */}
      <section className="gz-collection-section">
        <div className="gz-collection-header">
          <p className="gz-collection-kicker">The 1998 Reserve</p>
          <h2 className="gz-collection-title">SIGNATURE COLLECTION</h2>
        </div>

        <div className="gz-product-grid">
          {products.slice(0, 6).map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              addToCart={addToCart}
              theme="dark"
            />
          ))}
        </div>

        <div className="gz-view-all-wrap">
          <Link to="/shop" className="gz-btn-outline">
            View All Fragrances
          </Link>
        </div>
      </section>

      {/* Non-Stop Luxury Gold Ticker Strip */}
        <div className="gz-nonstop-ticker" aria-hidden="true">
          <div className="gz-ticker-track">
            <span>EXTRAIT DE PARFUM</span>
            <span className="gz-ticker-dot">✦</span>
            <span>AGED OUD & GOLDEN AMBER</span>
            <span className="gz-ticker-dot">✦</span>
            <span>EST. 1998 ATELIER</span>
            <span className="gz-ticker-dot">✦</span>
            <span>HAND-MACERATED IN SMALL BATCHES</span>
            <span className="gz-ticker-dot">✦</span>
            <span>SINGAPORE BOUTIQUE PICKUP</span>
            <span className="gz-ticker-dot">✦</span>
            <span>EXTRAIT DE PARFUM</span>
            <span className="gz-ticker-dot">✦</span>
            <span>AGED OUD & GOLDEN AMBER</span>
            <span className="gz-ticker-dot">✦</span>
            <span>EST. 1998 ATELIER</span>
            <span className="gz-ticker-dot">✦</span>
            <span>HAND-MACERATED IN SMALL BATCHES</span>
            <span className="gz-ticker-dot">✦</span>
            <span>SINGAPORE BOUTIQUE PICKUP</span>
            <span className="gz-ticker-dot">✦</span>
          </div>
        </div>
      
      {/* Additional Luxury Animatic Section Below Signature Collection */}
      <section
        className="gz-atelier-animatic gz-animatic-reveal"
        onMouseMove={handleAnimaticMouseMove}
        onMouseLeave={handleAnimaticMouseLeave}
      >
        <div className="gz-animatic-beam" />
        <div className="gz-animatic-glow" />

        {/* Rising Gold Embers */}
        <div className="gz-animatic-particles" aria-hidden="true">
          <span style={{ "--x": "12%", "--d": "7s", "--delay": "0s" }} />
          <span style={{ "--x": "26%", "--d": "9s", "--delay": "1.2s" }} />
          <span style={{ "--x": "44%", "--d": "6.8s", "--delay": "0.6s" }} />
          <span style={{ "--x": "63%", "--d": "8.4s", "--delay": "1.8s" }} />
          <span style={{ "--x": "78%", "--d": "7.6s", "--delay": "0.9s" }} />
          <span style={{ "--x": "91%", "--d": "9.5s", "--delay": "1.5s" }} />
        </div>

        <div className="gz-animatic-stage">
          {/* Left Animated Story & Craft */}
          <div className="gz-animatic-copy">
            <p className="gz-animatic-kicker">Sensory Motion • 1998 Atelier</p>
            <h2 className="gz-animatic-title">
              Where Rare Oud Meets Golden Mist
            </h2>
            <p className="gz-animatic-desc">
              Each batch rests in dark glass to deepen its resinous warmth, citrus sparkle, and velvety spice — crafted for unforgettable presence day and night.
            </p>

            <div className="gz-animatic-pills">
              <div className="gz-pill">
                <span className="gz-pill-num">12+ Hrs</span>
                <span className="gz-pill-label">Extrait Longevity</span>
              </div>
              <div className="gz-pill">
                <span className="gz-pill-num">100 ML</span>
                <span className="gz-pill-label">Signature Flacon</span>
              </div>
              <div className="gz-pill">
                <span className="gz-pill-num">Small Batch</span>
                <span className="gz-pill-label">Hand-Macerated</span>
              </div>
            </div>

            <div className="gz-animatic-cta">
              <Link to="/shop" className="gz-btn-gold">
                Shop All Scents
              </Link>
              <Link to="/how-it-works" className="gz-btn-outline">
                How It Works
              </Link>
            </div>
          </div>

          {/* Right Interactive 3D Floating Bottle */}
          <div
            className="gz-animatic-bottle-box"
            style={{
              transform: `perspective(1000px) rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
            }}
          >
            <div className="gz-animatic-ring" />
            <img
              src="/images/talisman-hover.webp"
              alt="Gazran 1998 Animatic Showcase"
              className="gz-animatic-bottle-img"
            />
          </div>
        </div>
      </section>
      {/* Interactive 3D Scent Journey Section */}
<section className="gz-scent-journey gz-animatic-reveal">
    <div className="gz-collection-header">
        <p className="gz-collection-kicker">THE SCENT JOURNEY</p>
        <h2 className="gz-collection-title">EXPLORE THE LAYERS</h2>
        <p className="gz-collection-subtitle">Click a bottle to reveal its composition.</p>
    </div>

    <div className="gz-3d-stage">
        {/* Left Bottle (TF) */}
        <Link
          to="/shop"
          className={`gz-bottle-container ${hoveredBottle === 'tf' ? 'hovered' : ''}`}
          onMouseEnter={() => setHoveredBottle('tf')}
          onMouseLeave={() => setHoveredBottle(null)}
        >
            <div className="gz-bottle-thumb">
                <img src="/images/black-hover.webp" alt="Gazran TF Oud Wood" />
            </div>
            <h3>TF OUD WOOD</h3>
        </Link>

        {/* Center 3D Scent Pyramid */}
        <div className="gz-pyramid-view">
            <Suspense fallback={<div style={{color: 'white'}}>Loading 3D...</div>}>
            <Canvas camera={{ position: [0, 0.6, 10], fov: 45 }}>
  <ambientLight intensity={0.85} />
  <directionalLight position={[6, 8, 6]} intensity={1.4} />
  <pointLight position={[-6, -4, 4]} intensity={0.9} color="#ffd78a" />
  <ScentJourney activeBottle={hoveredBottle} />
</Canvas>
            </Suspense>
        </div>

        {/* Right Bottle (PR) */}
        <Link
          to="/shop"
          className={`gz-bottle-container ${hoveredBottle === 'pr' ? 'hovered' : ''}`}
          onMouseEnter={() => setHoveredBottle('pr')}
          onMouseLeave={() => setHoveredBottle(null)}
        >
            <div className="gz-bottle-thumb">
                <img src="/images/yellow-hover.webp" alt="Gazran PR One Million" />
            </div>
            <h3>PR ONE MILLION</h3>
        </Link>
    </div>
</section>
    </div>
  );
}
