import { useState, useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import "./Header.css";

export default function Header({ cartCount = 0 }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const isOurStoryActive =
    pathname === "/our-story" || pathname === "/about";

  return (
    <>
      {/* Top Boutique Announcement Strip */}
     

      <header className={`gz-header ${scrolled ? "scrolled" : ""}`}>
         {/* <div className="gz-top-strip">
        Extrait de Parfum • Boutique Pickup Available in Singapore
      </div> */}
        <div className="gz-nav-container">
          {/* Left: Brand Logo */}
          <Link to="/" className="gz-logo" onClick={closeMenu}>
            <img
              src="/images/gazran-logo.png"
              alt="GAZRAN 1998 — Gazran Fragrances"
              className="gz-logo-img"
            />
          </Link>

          {/* Mobile Hamburger Button */}
          <button
            className="gz-mobile-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle Menu"
          >
            {menuOpen ? "✕" : "☰"}
          </button>

          {/* Right: Navigation Links */}
          <ul className={`gz-nav-links ${menuOpen ? "open" : ""}`}>
            <li>
              <NavLink
                to="/"
                end
                onClick={closeMenu}
                className={({ isActive }) => `gz-link ${isActive ? "active" : ""}`}
              >
                Home
              </NavLink>
            </li>

            {/* Shop with Animated Dropdown */}
            <li className="gz-dropdown-wrapper">
              <NavLink
                to="/shop"
                onClick={closeMenu}
                className={({ isActive }) => `gz-link ${isActive ? "active" : ""}`}
              >
                Shop <span className="gz-arrow">▾</span>
              </NavLink>

              <div className="gz-dropdown-menu">
                <div className="gz-dropdown-card">
                  <Link to="/shop" onClick={closeMenu} className="gz-dropdown-item">
                    All Fragrances
                  </Link>
                  <Link to="/shop/own-creations" onClick={closeMenu} className="gz-dropdown-item">
                    Own Creations
                  </Link>
                  <Link to="/shop/inspired-edition" onClick={closeMenu} className="gz-dropdown-item">
                    Inspired Edition
                  </Link>
                  <Link to="/shop/1998-reserve" onClick={closeMenu} className="gz-dropdown-item">
                    1998 Reserve
                  </Link>
                </div>
              </div>
            </li>

            <li>
              <NavLink
                to="/our-story"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `gz-link ${isActive || isOurStoryActive ? "active" : ""}`
                }
              >
                Our Story
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/faq"
                onClick={closeMenu}
                className={({ isActive }) => `gz-link ${isActive ? "active" : ""}`}
              >
                FAQ
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/contact"
                onClick={closeMenu}
                className={({ isActive }) => `gz-link ${isActive ? "active" : ""}`}
              >
                Contact Us
              </NavLink>
            </li>

            {/* Animated Cart Icon & Button */}
            <li>
              <NavLink
                to="/cart"
                onClick={closeMenu}
                className={({ isActive }) =>
                  `gz-cart-btn ${isActive ? "active" : ""}`
                }
                aria-label={`Cart (${cartCount} items)`}
              >
                <svg
                  width="15"
                  height="15"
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
                <span>Cart</span>
                <span key={cartCount} className="gz-cart-badge">
                  {cartCount}
                </span>
              </NavLink>
            </li>
          </ul>
        </div>
      </header>
    </>
  );
}