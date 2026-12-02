import { useState, useEffect } from "react";
import { NavLink, Link } from "react-router-dom";
import "./Header.css";

export default function Header({ cartCount = 0 }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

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
                to="/checkout"
                onClick={closeMenu}
                className={({ isActive }) => `gz-link ${isActive ? "active" : ""}`}
              >
                Checkout
              </NavLink>
            </li>

            {/* Animated Cart Button */}
            <li>
              <Link to="/cart" onClick={closeMenu} className="gz-cart-btn">
                <span>Cart</span>
                <span key={cartCount} className="gz-cart-badge">
                  {cartCount}
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </header>
    </>
  );
}