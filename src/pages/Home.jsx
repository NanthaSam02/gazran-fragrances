import React, { useState, useRef, useEffect, Suspense } from "react";
import { Link } from "react-router-dom";
import "./Home.css";
import { products1, getProductSlug } from "../data/products1";
import ProductCard from "../components/ProductCard";
import { Canvas } from "@react-three/fiber";
import BottleModel from "../components/BottleModel";
import { ScentJourney } from "../components/ScentPyramid";
import SantaCap from "../components/SantaCap";
import {
  BASE_BOTTLES_SOLD,
  fetchLiveBottlesSold,
} from "../utils/bottlesCounter";

const GOOGLE_REVIEWS_URL =
  "https://www.google.com/maps/place/GAZRAN+FRAGRANCES/@1.3063023,103.8589018,17z/data=!3m1!5s0x31da19b7c82c64ed:0x852f625d46a5a3cb!4m16!1m9!3m8!1s0x31da19b016e6b157:0x8d1d6c79a919f1ac!2sGAZRAN+FRAGRANCES!8m2!3d1.3063023!4d103.8589018!9m1!1b1!16s%2Fg%2F11n52n5__d!3m5!1s0x31da19b016e6b157:0x8d1d6c79a919f1ac!8m2!3d1.3063023!4d103.8589018!16s%2Fg%2F11n52n5__d?entry=ttu&g_ep=EgoyMDI2MTIwMS4wIKXMDSoASAFQAw%3D%3D";

const LEAVE_GOOGLE_REVIEW_URL =
  "https://www.google.com/maps/place/GAZRAN+FRAGRANCES/@1.3063023,103.8589018,17z/data=!3m1!5s0x31da19b7c82c64ed:0x852f625d46a5a3cb!4m18!1m9!3m8!1s0x31da19b016e6b157:0x8d1d6c79a919f1ac!2sGAZRAN+FRAGRANCES!8m2!3d1.3063023!4d103.8589018!9m1!1b1!16s%2Fg%2F11n52n5__d!3m7!1s0x31da19b016e6b157:0x8d1d6c79a919f1ac!8m2!3d1.3063023!4d103.8589018!9m1!1b1!16s%2Fg%2F11n52n5__d?entry=ttu&g_ep=EgoyMDI2MTIwMS4wIKXMDSoASAFQAw%3D%3D";

// Easy-to-edit Google Reviews list — update quotes/names directly from the Google Maps listing above
const GOOGLE_REVIEWS = [
  {
    id: "gr-1",
    author: "Showroom Guest",
    source: "Google Review",
    rating: 5,
    quote:
      "Warm, welcoming guidance at the Song Lin Building showroom. Sampling multiple scents made choosing a personal signature effortless.",
  },
  {
    id: "gr-2",
    author: "Boutique Customer",
    source: "Google Review",
    rating: 5,
    quote:
      "Smooth Extrait de Parfum blends with great character from opening to dry-down. Picked up a 100 mL bottle and a 10 mL pocket spray.",
  },
  {
    id: "gr-3",
    author: "Gift Shopper",
    source: "Google Review",
    rating: 5,
    quote:
      "Thoughtful family-run fragrance house in Singapore with refined oud and everyday scents suited for both personal wear and gifting.",
  },
];

export default function Home({ addToCart }) {
  const [hoveredBottle, setHoveredBottle] = useState(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [bottlesSold, setBottlesSold] = useState(BASE_BOTTLES_SOLD);

  useEffect(() => {
    let mounted = true;
    const syncLiveCount = async () => {
      const liveTotal = await fetchLiveBottlesSold();
      if (mounted) {
        setBottlesSold(liveTotal);
      }
    };

    void syncLiveCount();

    const handleFocus = () => {
      void syncLiveCount();
    };
    window.addEventListener("focus", handleFocus);
    const intervalId = window.setInterval(syncLiveCount, 30000);

    return () => {
      mounted = false;
      window.removeEventListener("focus", handleFocus);
      window.clearInterval(intervalId);
    };
  }, []);

  const formattedBottlesSold = bottlesSold.toLocaleString("en-SG");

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

  const ownCreationsProducts = products1.filter(
    (item) => !item.comingSoon && item.category === "own-creations"
  );

  const inspiredCollectionProducts = products1
    .filter(
      (item) => !item.comingSoon && item.category === "inspired-edition"
    )
    .slice(0, 6);

  const leftNoteProduct = ownCreationsProducts[0];
  const rightNoteProduct = ownCreationsProducts[1];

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
          <p className="gz-hero-kicker">
            <span className="gz-cap-anchor">
              <SantaCap size="sm" />Y
            </span>
            OUR PRESENCE. BOTTLED.
          </p>
          <h1 className="gz-hero-title">
            <span className="gz-cap-anchor">
              <SantaCap size="lg" />F
            </span>
            IND YOUR SIGNATURE SCENT
          </h1>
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
            <span className="gz-legacy-kicker">
              <span className="gz-cap-anchor">
                <SantaCap size="sm" />G
              </span>
              AZRAN 1998
            </span>
            <h2 className="gz-legacy-title">
              <span className="gz-cap-anchor">
                <SantaCap size="lg" />A
              </span>{" "}
              Family Legacy in Fragrance
            </h2>
            <p className="gz-legacy-copy">
              <span className="gz-cap-anchor">
                <SantaCap size="sm" variant="para" />G
              </span>
              azran is a family-owned fragrance house based in Singapore, shaped by four generations of perfumery heritage and over 25 years of family business experience.
            </p>
            <p className="gz-legacy-copy">
              <span className="gz-cap-anchor">
                <SantaCap size="sm" variant="para" />W
              </span>
              e specialise in inspired fragrances, original creations, distinctive oud blends and exclusive perfume gift sets. From recreating well-loved scent profiles to crafting something uniquely our own, we carry our family's passion into fragrances to wear, gift and remember.
            </p>
            <Link to="/our-story" className="gz-legacy-cta">
              DISCOVER OUR STORY →
            </Link>
          </div>
        </div>
      </section>
     {/* Discover Gazran Section */}
      <section className="gz-collection-section">
        <div className="gz-collection-header">
          <p className="gz-collection-kicker">
            <span className="gz-cap-anchor">
              <SantaCap size="sm" />G
            </span>
            AZRAN 1998
          </p>
          {/* <h2 className="gz-collection-title">DISCOVER GAZRAN</h2> */}
        </div>

        {/* Category 1 — Own Creations */}
        {ownCreationsProducts.length > 0 && (
          <div className="gz-collection-group">
            <div className="gz-collection-subhead">
              <span className="gz-collection-subline" aria-hidden="true" />
              <h3 className="gz-collection-subtitle-cat">Own Creations</h3>
              <span className="gz-collection-subline" aria-hidden="true" />
            </div>

            <div
              className={`gz-product-grid${
                ownCreationsProducts.length === 1
                  ? " gz-product-grid--one"
                  : ownCreationsProducts.length === 2
                  ? " gz-product-grid--two"
                  : ""
              }`}
            >
              {ownCreationsProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  addToCart={addToCart}
                />
              ))}
            </div>
          </div>
        )}

        {/* Category 2 — Inspired Collection */}
        {inspiredCollectionProducts.length > 0 && (
          <div className="gz-collection-group">
            <div className="gz-collection-subhead">
              <span className="gz-collection-subline" aria-hidden="true" />
              <h3 className="gz-collection-subtitle-cat">
                Inspired Collection
              </h3>
              <span className="gz-collection-subline" aria-hidden="true" />
            </div>

            <div className="gz-product-grid">
              {inspiredCollectionProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  addToCart={addToCart}
                />
              ))}
            </div>
          </div>
        )}

        <div className="gz-view-all-wrap">
          <Link to="/shop" className="gz-btn-outline">
            View All Fragrances
          </Link>
        </div>
      </section>

{/* Shop by Scent Section */}
      <section className="gz-brand-banner gz-animatic-reveal">
        <h2>
          <span className="gz-cap-anchor">
            <SantaCap size="md" />S
          </span>
          hop by Scent
        </h2>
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
          <h2 className="gz-collection-title">
            <span className="gz-cap-anchor">
              <SantaCap size="md" />D
            </span>
            ISCOVER THE NOTES
          </h2>
          <p className="gz-collection-subtitle">
            Select a fragrance to explore its top, heart and base notes.
          </p>
        </div>

        <div className="gz-3d-stage">
          {/* Left Bottle (Own Creation 1) */}
          <Link
            to={
              leftNoteProduct
                ? `/product/${getProductSlug(leftNoteProduct)}`
                : "/shop"
            }
            className={`gz-bottle-container ${hoveredBottle === "tf" ? "hovered" : ""}`}
            onMouseEnter={() => setHoveredBottle("tf")}
            onMouseLeave={() => setHoveredBottle(null)}
          >
            <div className="gz-bottle-thumb">
              <img
                src={leftNoteProduct?.image || "/images/black-hover.webp"}
                alt={
                  leftNoteProduct
                    ? `Gazran 1998 ${leftNoteProduct.name} Extrait de Parfum bottle`
                    : "Gazran 1998 Own Creation bottle"
                }
              />
            </div>
            <h3>{(leftNoteProduct?.name || "Ivory Oud").toUpperCase()}</h3>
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

          {/* Right Bottle (Own Creation 2) */}
          <Link
            to={
              rightNoteProduct
                ? `/product/${getProductSlug(rightNoteProduct)}`
                : "/shop"
            }
            className={`gz-bottle-container ${hoveredBottle === "pr" ? "hovered" : ""}`}
            onMouseEnter={() => setHoveredBottle("pr")}
            onMouseLeave={() => setHoveredBottle(null)}
          >
            <div className="gz-bottle-thumb">
              <img
                src={rightNoteProduct?.image || "/images/yellow-hover.webp"}
                alt={
                  rightNoteProduct
                    ? `Gazran 1998 ${rightNoteProduct.name} Extrait de Parfum bottle`
                    : "Gazran 1998 Own Creation bottle"
                }
              />
            </div>
            <h3>{(rightNoteProduct?.name || "Caramel Oud").toUpperCase()}</h3>
          </Link>
        </div>
      </section>

      {/* Milestone Highlight Section (Directly Above Google Reviews) */}
      <section className="gz-milestone-section gz-animatic-reveal">
        <div className="gz-milestone-inner">
          <div className="gz-milestone-kicker-row">
            <span className="gz-live-dot" aria-hidden="true" />
            <p className="gz-milestone-kicker">GAZRAN 1998 MILESTONE • LIVE</p>
          </div>
          <div className="gz-milestone-number" aria-hidden="true">
            {formattedBottlesSold}
          </div>
          <h2 className="gz-milestone-heading">
            Over {formattedBottlesSold} bottles sold till now
          </h2>
          <p className="gz-milestone-sub">
            Trusted across Singapore and beyond for signature scents crafted to wear, gift and remember.
          </p>
        </div>
      </section>

      {/* Google Reviews Section (Above Footer) */}
      <section className="gz-reviews-section gz-animatic-reveal">
        <div className="gz-reviews-wrap">
          <div className="gz-reviews-header">
            <a
              href={LEAVE_GOOGLE_REVIEW_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="gz-reviews-brand-row"
              aria-label="Read and leave Google reviews for Gazran Fragrances"
            >
              <span className="gz-google-g" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.1A12 12 0 0 0 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.27v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.37l4-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.63l4 3.1C6.23 6.88 8.88 4.77 12 4.77z"
                  />
                </svg>
              </span>
              <span className="gz-reviews-kicker">GOOGLE REVIEWS</span>
              <span className="gz-reviews-stars" aria-label="5 out of 5 stars">
                ★★★★★
              </span>
            </a>

            <h2 className="gz-reviews-title">
              <span className="gz-cap-anchor">
                <SantaCap size="md" />W
              </span>
              hat Our Guests Say on Google
            </h2>
            <p className="gz-reviews-subtitle">
              Gazran Fragrances • 1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore
            </p>

            <div className="gz-reviews-actions">
              <a
                href={GOOGLE_REVIEWS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="gz-reviews-btn-primary"
              >
                View All Reviews on Google →
              </a>
              <a
                href={LEAVE_GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="gz-reviews-btn-outline"
              >
                Leave a Google Review
              </a>
            </div>
          </div>

          <div
            className="gz-reviews-grid"
            onClick={(e) => {
              if (!e.target.closest("a")) {
                window.open(
                  LEAVE_GOOGLE_REVIEW_URL,
                  "_blank",
                  "noopener,noreferrer"
                );
              }
            }}
          >
            {GOOGLE_REVIEWS.map((review) => (
              <a
                key={review.id}
                href={LEAVE_GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="gz-review-card"
              >
                <div className="gz-review-card-top">
                  <span
                    className="gz-review-card-stars"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {"★".repeat(review.rating)}
                  </span>
                  <span className="gz-review-card-source">{review.source}</span>
                </div>
                <p className="gz-review-quote">&ldquo;{review.quote}&rdquo;</p>
                <p className="gz-review-author">— {review.author}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
