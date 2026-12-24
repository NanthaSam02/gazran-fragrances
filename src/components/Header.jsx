import { useState, useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import {
  ENABLE_CHRISTMAS_THEME,
  CHRISTMAS_ANNOUNCEMENT_TEXT,
} from "../config/seasonalTheme";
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
        {ENABLE_CHRISTMAS_THEME && (
          <div className="gz-top-strip gz-festive-strip" role="note">
            {CHRISTMAS_ANNOUNCEMENT_TEXT}
          </div>
        )}
        {ENABLE_CHRISTMAS_THEME && (
          <div className="gz-header-festive-garland" aria-hidden="true">
            {/* Left subtle pine & crimson holly sprig */}
            <svg
              className="gz-header-sprig is-left"
              viewBox="0 0 92 34"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 6 Q26 15 54 11"
                stroke="#C9A96E"
                strokeWidth="0.9"
                strokeOpacity="0.65"
              />
              <path
                d="M6 12 C12 6, 20 8, 16 15 C24 11, 31 15, 25 21 C34 15, 42 18, 37 24"
                stroke="#1F3A2E"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <path
                d="M14 9 L19 3 M22 11 L28 5 M31 12 L37 7 M10 14 L12 22 M20 15 L23 23"
                stroke="#2A4B3C"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
              <circle cx="19" cy="14" r="2.2" fill="#9E2429" />
              <circle cx="24" cy="16" r="1.9" fill="#B8292F" />
              <circle cx="21" cy="19" r="1.7" fill="#8E1C21" />
              <circle cx="62" cy="8" r="1.1" fill="#C9A96E" opacity="0.7" />
              <circle cx="80" cy="11" r="0.9" fill="#C9A96E" opacity="0.55" />
            </svg>

            {/* Right subtle pine & crimson holly sprig */}
            <svg
              className="gz-header-sprig is-right"
              viewBox="0 0 92 34"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M90 6 Q66 15 38 11"
                stroke="#C9A96E"
                strokeWidth="0.9"
                strokeOpacity="0.65"
              />
              <path
                d="M86 12 C80 6, 72 8, 76 15 C68 11, 61 15, 67 21 C58 15, 50 18, 55 24"
                stroke="#1F3A2E"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <path
                d="M78 9 L73 3 M70 11 L64 5 M61 12 L55 7 M82 14 L80 22 M72 15 L69 23"
                stroke="#2A4B3C"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
              <circle cx="73" cy="14" r="2.2" fill="#9E2429" />
              <circle cx="68" cy="16" r="1.9" fill="#B8292F" />
              <circle cx="71" cy="19" r="1.7" fill="#8E1C21" />
              <circle cx="30" cy="8" r="1.1" fill="#C9A96E" opacity="0.7" />
              <circle cx="12" cy="11" r="0.9" fill="#C9A96E" opacity="0.55" />
            </svg>

            <span className="gz-header-twinkle t1" />
            <span className="gz-header-twinkle t2" />
            <span className="gz-header-twinkle t3" />
          </div>
        )}
        <div className="gz-nav-container">
          {/* Left: Brand Logo + Compact Animated Sleigh Running Toward Logo */}
          <div className="gz-brand-cluster">
            <Link to="/" className="gz-logo" onClick={closeMenu}>
              <img
                src="/images/gazran-logo.png"
                alt="GAZRAN 1998 — Gazran Fragrances"
                className="gz-logo-img"
              />
            </Link>

            {ENABLE_CHRISTMAS_THEME && (
              <div className="gz-header-sleigh-wrap" aria-hidden="true">
                <div className="gz-header-sleigh-runner">
                  <svg
                    className="gz-header-sleigh-svg"
                    viewBox="0 0 184 44"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <linearGradient id="gzNavTrail" x1="0" y1="22" x2="54" y2="22" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#C9A96E" stopOpacity="0" />
                        <stop offset="65%" stopColor="#C9A96E" stopOpacity="0.65" />
                        <stop offset="100%" stopColor="#E9CE96" stopOpacity="0.95" />
                      </linearGradient>
                      <linearGradient id="gzNavSleighRed" x1="50" y1="16" x2="90" y2="34" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#A6262B" />
                        <stop offset="100%" stopColor="#6D1A1E" />
                      </linearGradient>
                      <linearGradient id="gzNavReindeer" x1="0" y1="0" x2="30" y2="26" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#6D4326" />
                        <stop offset="100%" stopColor="#3B2313" />
                      </linearGradient>
                    </defs>

                    {/* Warm champagne sparkle trail behind sleigh */}
                    <path
                      d="M4 29 C18 31, 34 27, 50 30"
                      stroke="url(#gzNavTrail)"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeDasharray="2.5 3.5"
                    />
                    <circle cx="14" cy="26" r="1.1" fill="#C9A96E" opacity="0.7" />
                    <circle cx="28" cy="32" r="1.3" fill="#B4935B" opacity="0.85" />
                    <circle cx="42" cy="25" r="1.1" fill="#C9A96E" opacity="0.9" />

                    {/* Sleek gold sleigh runners & red carriage */}
                    <path
                      d="M50 35 H82 C87 35, 90 32, 90 28.5"
                      stroke="#B4935B"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M55 35 L58 30 M75 35 L77 30"
                      stroke="#B4935B"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                    />
                    <path
                      d="M52 23 C52 19, 55 17.5, 58.5 18.5 C62 21, 67 22.5, 74 21.5 L84 18.5 C86.5 17.8, 88 21, 85.5 26 C83.8 29.5, 79 31, 72 31 H57.5 C53.5 31, 52 27.5, 52 23 Z"
                      fill="url(#gzNavSleighRed)"
                      stroke="#C9A96E"
                      strokeWidth="0.9"
                    />
                    {/* Santa silhouette with red hat & white trim */}
                    <circle cx="65" cy="15" r="2.8" fill="#F2CFC2" stroke="#C9A96E" strokeWidth="0.5" />
                    <path d="M62.5 16 C63.5 18.5, 66.5 18.5, 67.5 16" fill="#FAF6EE" />
                    <path d="M60.5 12.5 C62.5 8.8, 67.2 8.8, 69 12.2 L66.8 13.5 H61.4 Z" fill="#B8292F" />
                    <circle cx="60" cy="12.5" r="1.2" fill="#FAF6EE" />
                    <path
                      d="M59 22.2 C60.2 17, 68 16.8, 70.5 22"
                      fill="#B8292F"
                      stroke="#FAF6EE"
                      strokeWidth="0.65"
                    />

                    {/* Reins */}
                    <path
                      d="M70 20 Q96 24 115 20 M70 20 Q124 25 152 18.5"
                      stroke="#B4935B"
                      strokeWidth="0.8"
                      opacity="0.85"
                    />

                    {/* Rear Reindeer */}
                    <g transform="translate(97, 9)">
                      <path
                        d="M6 16 C10 13.5, 16 13.5, 20 15.5 L22.5 9.5 C23.3 8, 26 8, 27 9.5 L24.2 11.2 L22.5 17 L26 23 M20 17 L18 24 M9 17 L5.5 23.5 M11 17 L12.5 23"
                        stroke="url(#gzNavReindeer)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M6 15.2 C10.5 13.5, 16.5 13.5, 20.5 16 C18 18.5, 11 18.5, 6 15.2 Z"
                        fill="url(#gzNavReindeer)"
                      />
                      <path
                        d="M22.5 8 L21 4 M21 5.5 L19 4.8 M24.2 8 L26 4"
                        stroke="#B4935B"
                        strokeWidth="0.9"
                        strokeLinecap="round"
                      />
                    </g>

                    {/* Lead Reindeer */}
                    <g transform="translate(136, 6)">
                      <path
                        d="M6 16 C10 13.5, 16 13.5, 20 15.5 L22.5 9.5 C23.3 8, 26.5 8, 27.5 9.5 L24.2 11.2 L22.5 17 L27 23 M20 17 L18 24 M9 17 L4.5 22.8 M11 17 L13.5 23"
                        stroke="url(#gzNavReindeer)"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M6 15.2 C10.5 13.5, 16.5 13.5, 20.5 16 C18 18.5, 11 18.5, 6 15.2 Z"
                        fill="url(#gzNavReindeer)"
                      />
                      <path
                        d="M22.5 8 L21 3.2 M21 5.5 L18.5 4.8 M24.2 8 L26.5 3.2"
                        stroke="#B4935B"
                        strokeWidth="0.95"
                        strokeLinecap="round"
                      />
                      <circle cx="27.5" cy="9.5" r="1.4" fill="#B8292F" />
                    </g>
                  </svg>
                </div>
              </div>
            )}
          </div>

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