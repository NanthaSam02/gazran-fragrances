import React, { useState, useRef, useEffect, Suspense } from "react";
import { Link } from "react-router-dom";
import "./Home.css";
import { products1 } from "../data/products1";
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

  const discoverProducts = products1
    .filter((item) => !item.isTestProduct && !item.comingSoon)
    .slice(0, 6);

  return (
    <div>
      {/* Full-Screen Luxury Animation Video Hero */}
<section className="gz-hero">
  <img
    src="/images/black-hover.webp"
    alt="Gazran Fragrances Singapore Atelier signature oud bottle"
    className="gz-hero-bg-img"
  />
      

        {/* Cinematic Overlay & Ambient Gold Glow */}
        <div className="gz-hero-overlay" />
        <div className="gz-hero-glow" />

      
        {/* Center GAZRAN FRAGRANCES Animated Branding */}
        <div className="gz-hero-content">
          <p className="gz-hero-kicker">YOUR PRESENCE. BOTTLED.</p>
          <h1 className="gz-hero-title">FIND YOUR SIGNATURE SCENT</h1>
          <p className="gz-hero-subtitle">
            From fresh citrus and juicy fruits to warm woods, rich oud and sweet gourmand blends, discover a fragrance that feels like you.
          </p>

          <div className="gz-hero-actions">
            <Link to="/shop" className="gz-btn-gold">
              SHOP ALL FRAGRANCES
            </Link>
            <Link to="/book-visit" className="gz-btn-outline">
              VISIT OUR SHOWROOM
            </Link>
          </div>
        </div>

     

  
      </section>

      {/* A Family Legacy in Fragrance Split Section */}
      <section className="gz-legacy-section">
        <div className="gz-legacy-container">
          <div className="gz-legacy-media">
            <img
              src="/images/family-legacy.jpeg"
              alt="Gazran 1998 family perfumery craft and fragrance blending in Singapore"
              className="gz-legacy-img"
            />
          </div>
          <div className="gz-legacy-content">
            <span className="gz-legacy-kicker">GAZRAN 1998</span>
            <h2 className="gz-legacy-title">A Family Legacy in Fragrance</h2>
            <p className="gz-legacy-copy">
              Gazran is a family-owned fragrance house based in Singapore, shaped by four generations of perfumery heritage and over 25 years of family business experience.
            </p>
            <p className="gz-legacy-copy">
              We specialise in inspired fragrances, original creations, distinctive oud blends and exclusive perfume gift sets. From recreating well-loved scent profiles to crafting something uniquely our own, we carry our family's passion into fragrances to wear, gift and remember.
            </p>
            <Link to="/about" className="gz-legacy-cta">
              DISCOVER OUR STORY →
            </Link>
          </div>
        </div>
      </section>
     {/* Discover Gazran Section */}
      <section className="gz-collection-section">
        <div className="gz-collection-header">
          <p className="gz-collection-kicker">GAZRAN 1998</p>
          <h2 className="gz-collection-title">DISCOVER GAZRAN</h2>
        </div>

        <div className="gz-product-grid">
          {discoverProducts.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              addToCart={addToCart}
            />
          ))}
        </div>

        <div className="gz-view-all-wrap">
          <Link to="/shop" className="gz-btn-outline">
            View All Fragrances
          </Link>
        </div>
      </section>

{/* Shop by Scent Section */}
      <section className="gz-brand-banner gz-animatic-reveal">
        <h2>Shop by Scent</h2>
        <p>Follow the notes you love. Discover your next fragrance.</p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "12px",
            marginTop: "20px",
          }}
        >
          {["Citrus", "Fruity", "Floral", "Woody", "Oud", "Gourmand"].map(
            (family) => (
              <Link
                key={family}
                to={`/shop?scent=${family.toLowerCase()}`}
                className="gz-btn-outline"
              >
                {family}
              </Link>
            )
          )}
          <Link to="/shop" className="gz-btn-gold">
            View All Scent Families
          </Link>
        </div>
      </section>
      

{/* Interactive 3D Discover the Notes Section */}
      <section className="gz-scent-journey gz-animatic-reveal">
        <div className="gz-collection-header">
          <p className="gz-collection-kicker">FRAGRANCE COMPOSITION</p>
          <h2 className="gz-collection-title">DISCOVER THE NOTES</h2>
          <p className="gz-collection-subtitle">
            Select a fragrance to explore its top, heart and base notes.
          </p>
        </div>

        <div className="gz-3d-stage">
          {/* Left Bottle (Oud Syndicate) */}
          <Link
            to="/shop"
            className={`gz-bottle-container ${hoveredBottle === "tf" ? "hovered" : ""}`}
            onMouseEnter={() => setHoveredBottle("tf")}
            onMouseLeave={() => setHoveredBottle(null)}
          >
            <div className="gz-bottle-thumb">
              <img
                src="/images/black-hover.webp"
                alt="Gazran 1998 Oud Syndicate Extrait de Parfum bottle"
              />
            </div>
            <h3>OUD SYNDICATE</h3>
          </Link>

          {/* Center 3D Scent Pyramid */}
          <div className="gz-pyramid-view">
            <Suspense fallback={<div style={{ color: "white" }}>Loading 3D...</div>}>
              <Canvas camera={{ position: [0, 0.6, 10], fov: 45 }}>
                <ambientLight intensity={0.85} />
                <directionalLight position={[6, 8, 6]} intensity={1.4} />
                <pointLight position={[-6, -4, 4]} intensity={0.9} color="#ffd78a" />
                <ScentJourney activeBottle={hoveredBottle} />
              </Canvas>
            </Suspense>
          </div>

          {/* Right Bottle (Millionaire) */}
          <Link
            to="/shop"
            className={`gz-bottle-container ${hoveredBottle === "pr" ? "hovered" : ""}`}
            onMouseEnter={() => setHoveredBottle("pr")}
            onMouseLeave={() => setHoveredBottle(null)}
          >
            <div className="gz-bottle-thumb">
              <img
                src="/images/yellow-hover.webp"
                alt="Gazran 1998 Millionaire Extrait de Parfum bottle"
              />
            </div>
            <h3>MILLIONAIRE</h3>
          </Link>
        </div>
      </section>
    </div>
  );
}
