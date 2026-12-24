import { Link } from "react-router-dom";
import SantaCap from "../components/SantaCap";
import "./About.css";

export default function About() {
  return (
    <div className="gz-about-page">
      {/* Top Heritage Header */}
      <section className="gz-about-hero">
        <p className="gz-about-kicker">
          <span className="gz-cap-anchor">
            <SantaCap size="sm" />O
          </span>
          UR HERITAGE
        </p>
        <h1 className="gz-about-title">
          <span className="gz-cap-anchor">
            <SantaCap size="lg" />T
          </span>
          he Story of Gazran
        </h1>
        <div className="gz-about-divider" />
      </section>

      {/* Section 1: Fragrance Runs in Our Family */}
      <section className="gz-about-family">
        <div className="gz-about-wrap">
          <div className="gz-about-family-grid">
            <div className="gz-about-family-text">
              <h2 className="gz-about-heading">
                <span className="gz-cap-anchor">
                  <SantaCap size="lg" />F
                </span>
                ragrance Runs
                <br />
                in Our Family
              </h2>
              <div className="gz-about-rule" />
              <p className="gz-about-copy">
                <span className="gz-cap-anchor">
                  <SantaCap size="sm" variant="para" />O
                </span>
                ur family&apos;s connection to perfumery spans four generations. In 1998, our parents began a new chapter of that journey in Singapore. Today, Gazran carries that legacy forward, bringing together the knowledge passed down through our family and our own vision for its future. Fragrance has always been part of our lives, and Gazran is how we share that passion with you.
              </p>
            </div>

            <div className="gz-about-media">
              <img
                src="/images/family-legacy.jpeg"
                alt="Gazran 1998 family perfumery craft and fragrance blending in Singapore"
                className="gz-about-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Our Craft, Your Signature */}
      <section className="gz-about-craft">
        <div className="gz-about-wrap">
          <h2 className="gz-about-heading">
            <span className="gz-cap-anchor">
              <SantaCap size="lg" />O
            </span>
            ur Craft, Your Signature
          </h2>
          <div className="gz-about-rule" />
          <p className="gz-about-copy">
            <span className="gz-cap-anchor">
              <SantaCap size="sm" variant="para" />A
            </span>
            s a family-owned fragrance house, we specialise in inspired fragrances, original creations, distinctive oud blends and exclusive perfume gift sets. From recreating well-loved scent profiles to developing our own creations, we believe fragrance should feel personal—a reflection of your character, a reminder of someone special or a memory you carry with you.
          </p>
        </div>
      </section>

      {/* Section 3: Experience Gazran in Singapore */}
      <section className="gz-about-visit">
        <div className="gz-about-wrap">
          <h2 className="gz-about-heading">
            <span className="gz-cap-anchor">
              <SantaCap size="lg" />E
            </span>
            xperience Gazran in Singapore
          </h2>
          <div className="gz-about-rule" />
          <p className="gz-about-copy">
            <span className="gz-cap-anchor">
              <SantaCap size="sm" variant="para" />V
            </span>
            isit our Singapore showroom to explore our collections, discover our oud blends and find a fragrance that feels like yours. Whether you are choosing your everyday signature or a thoughtful gift, we look forward to welcoming you into our family&apos;s world of fragrance.
          </p>

          <div className="gz-about-address-row">
            <span className="gz-about-pin" aria-hidden="true">
              <svg
                width="18"
                height="22"
                viewBox="0 0 24 24"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
              </svg>
            </span>
            <span className="gz-about-address-pipe" aria-hidden="true" />
            <p className="gz-about-address-text">
              1 Syed Alwi Road, #03-01, Song Lin Building,
              <br />
              Singapore 207628
            </p>
          </div>

          <Link to="/shop" className="gz-about-cta">
            <span>EXPLORE OUR FRAGRANCES</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* Bottom Brand Signature Strip */}
      <section className="gz-about-signature" aria-label="Gazran 1998">
        <div className="gz-about-wrap">
          <div className="gz-about-signature-line" />
          <div className="gz-about-signature-mark">
            <span className="gz-about-signature-brand">GAZRAN</span>
            <span className="gz-about-signature-year">1998</span>
          </div>
        </div>
      </section>
    </div>
  );
}
