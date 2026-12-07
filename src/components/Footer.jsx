import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer({ cartCount = 0 }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="gz-footer">
      <div className="gz-footer-container">
      

        {/* 3-Column Section */}
        <div className="gz-footer-grid">
          {/* Column 1: Brand + Social Links */}
          <div>
            <h4 className="gz-footer-heading">Gazran Fragrances</h4>
            <p className="gz-footer-tagline">Find a fragrance that feels like you.</p>

            <div className="gz-footer-top">
              <Link to="/" className="gz-footer-logo-box" onClick={scrollToTop}>
                <img
                  src="/images/gazran-logo.png"
                  alt="GAZRAN 1998 — Gazran Fragrances Logo"
                  className="gz-footer-brand-img"
                />
              </Link>
            </div>
            <div className="gz-footer-socials">
              {/* Facebook */}
              <a
                href="https://www.facebook.com/profile.php?id=61586247068858"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://www.youtube.com/@gazranperfumer/shorts"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://www.instagram.com/gazranperfumer/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>

              {/* TikTok */}
              <a
                href="https://www.tiktok.com/@gazranperfumer"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Help (Separate Pages) */}
          <div>
            <h4 className="gz-footer-heading">Explore &amp; Help</h4>
         <ul className="gz-footer-links">
              <li>
                <Link to="/" onClick={scrollToTop}>
                  Home
                </Link>
              </li>
              <li>
                <Link to="/shop" onClick={scrollToTop}>
                  Shop
                </Link>
              </li>
              <li>
                <Link to="/our-story" onClick={scrollToTop}>
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/faq" onClick={scrollToTop}>
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/contact" onClick={scrollToTop}>
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/book-visit" onClick={scrollToTop}>
                  Visit Our Showroom
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" onClick={scrollToTop}>
                  Ordering & Collection
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" onClick={scrollToTop}>
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Get in Touch */}
          <div>
            <h4 className="gz-footer-heading">Get in Touch</h4>
            <ul className="gz-footer-contact">
              <li>
                <span className="gz-contact-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6.62 10.79a15.053 15.053 0 0 0 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                  </svg>
                </span>
                <a href="tel:+6596622429">+65 96622429</a>
              </li>
              <li>
                <span className="gz-contact-icon">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
                  </svg>
                </span>
                <a href="mailto:admin@gazranfragrances.com">
                  admin@gazranfragrances.com
                </a>
              </li>
            <a
                href="https://www.google.com/maps/place/GAZRAN+FRAGRANCES/@1.3063023,103.8589018,17z/data=!3m1!4b1!4m6!3m5!1s0x31da19b016e6b157:0x8d1d6c79a919f1ac!8m2!3d1.3063023!4d103.8589018!16s%2Fg%2F11n52n5__d?hl=en-SG&entry=ttu"
                target="_blank"
                rel="noopener noreferrer"
                className="gz-footer-location-link"
              >
                1 Syed Alwi Road
                <br />
                #03-01, Song Lin Building
                <br />
                Singapore 207628
              </a>
            </ul>
          </div>
        </div>

        {/* Copyright Row */}
        <div className="gz-footer-bottom">
          © 2026 Gazran Fragrances. All Rights Reserved | Designed by Plot Creative
        </div>
      </div>
      {/* Floating Cart Button Above WhatsApp */}
      <Link
        to="/cart"
        onClick={scrollToTop}
        className="gz-cart-float-btn"
        aria-label={`View Cart (${cartCount} items)`}
        title="View Cart"
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
        {cartCount > 0 && (
          <span className="gz-cart-float-badge">{cartCount}</span>
        )}
      </Link>

      {/* Floating WhatsApp Button Above Scroll-to-Top */}
      <a
        href="https://wa.me/6596622429?text=Hello%20Gazran%20Fragrances%2C%20I%20would%20like%20to%20enquire%20about%20your%20collection."
        target="_blank"
        rel="noopener noreferrer"
        className="gz-whatsapp-float-btn"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.76.458 3.478 1.328 4.992L2 22l5.188-1.359a9.927 9.927 0 0 0 4.844 1.234h.004c5.516 0 9.969-4.453 9.969-9.969 0-2.664-1.039-5.168-2.922-7.051A9.914 9.914 0 0 0 12.031 2zm5.828 14.141c-.242.68-1.406 1.305-1.938 1.383-.492.07-1.133.102-1.828-.117-.422-.133-.969-.313-1.664-.609-2.93-1.266-4.844-4.219-4.992-4.414-.148-.195-1.188-1.578-1.188-3.008 0-1.43.75-2.133 1.016-2.422.266-.289.578-.367.773-.367.195 0 .391.008.563.016.18.008.422-.07.656.5.242.586.828 2.016.898 2.164.078.148.125.32.023.516-.094.195-.141.32-.289.492-.148.172-.305.383-.438.516-.148.148-.297.305-.125.594.172.289.766 1.258 1.641 2.031 1.125 1 2.07 1.313 2.367 1.461.297.148.469.125.641-.078.172-.195.734-.852.93-1.148.195-.289.391-.242.656-.148.266.094 1.688.797 1.977.938.289.148.484.219.555.344.078.125.078.719-.164 1.398z" />
        </svg>
      </a>

      {/* Scroll to Top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        className="gz-scroll-top-btn"
        aria-label="Scroll to top"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="18 15 12 9 6 15" />
        </svg>
      </button>
    </footer>
  );
}