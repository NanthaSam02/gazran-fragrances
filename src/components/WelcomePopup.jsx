import { useState, useEffect, useRef } from "react";
import { ENABLE_CHRISTMAS_THEME } from "../config/seasonalTheme";
import {
  PROMO_CODE_TARGET,
  PROMO_PREF_KEY,
  XMAS10_EXPIRES_MS,
  getXmas10CountdownParts,
  isPromoCodeExpired,
} from "../utils/shipping";
import "./WelcomePopup.css";

const WELCOME_POPUP_KEY = "gazran_welcome_popup_closed";
const PROMO_CODE = PROMO_CODE_TARGET;

export default function WelcomePopup() {
  const [isOpen, setIsOpen] = useState(() => {
    try {
      return sessionStorage.getItem(WELCOME_POPUP_KEY) !== "true";
    } catch {
      return true;
    }
  });
  const [nowMs, setNowMs] = useState(() => Date.now());
  const isPromoExpired = isPromoCodeExpired(PROMO_CODE, nowMs);
  const countdown = getXmas10CountdownParts(nowMs);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    const syncPromoExpiry = () => {
      const current = Date.now();
      setNowMs(current);
      const expired = isPromoCodeExpired(PROMO_CODE, current);
      if (expired) {
        setCopied(false);
        document.body.style.overflow = "";
        try {
          if (localStorage.getItem(PROMO_PREF_KEY) === PROMO_CODE) {
            localStorage.removeItem(PROMO_PREF_KEY);
          }
        } catch {
          // Ignore storage errors
        }
      }
      return expired;
    };

    if (syncPromoExpiry() || !isOpen) return undefined;

    const remainingMs = XMAS10_EXPIRES_MS - Date.now();
    let cutoffTimer = null;
    if (remainingMs > 0 && remainingMs <= 2147483647) {
      cutoffTimer = setTimeout(syncPromoExpiry, remainingMs + 250);
    }

    const tickInterval = setInterval(syncPromoExpiry, 1000);
    const onFocusOrVisible = () => {
      if (document.visibilityState !== "hidden") {
        syncPromoExpiry();
      }
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    return () => {
      if (cutoffTimer) clearTimeout(cutoffTimer);
      clearInterval(tickInterval);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || isPromoExpired) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, isPromoExpired]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleDismiss = () => {
    try {
      sessionStorage.setItem(WELCOME_POPUP_KEY, "true");
    } catch {
      // Ignore storage errors
    }
    document.body.style.overflow = "";
    setIsOpen(false);
  };

  const handleCopyCode = async () => {
    if (isPromoCodeExpired(PROMO_CODE)) {
      setNowMs(Date.now());
      setCopied(false);
      return;
    }
    let copySucceeded = false;

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(PROMO_CODE);
        copySucceeded = true;
      }
    } catch {
      // Fallback below
    }

    if (!copySucceeded) {
      try {
        const helper = document.createElement("textarea");
        helper.value = PROMO_CODE;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        copySucceeded = document.execCommand("copy");
        document.body.removeChild(helper);
      } catch {
        copySucceeded = false;
      }
    }

    setCopied(true);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
    }, 2200);
  };

  if (!isOpen || isPromoExpired) return null;

  return (
    <div
      className={`gz-welcome-backdrop ${
        ENABLE_CHRISTMAS_THEME ? "christmas-theme is-christmas" : ""
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gz-welcome-heading"
    >
      <div className="gz-welcome-card">
        {ENABLE_CHRISTMAS_THEME && (
          <div className="gz-welcome-festive-corners" aria-hidden="true">
            {/* Top-left delicate evergreen & holly corner ornament */}
            <svg
              className="gz-welcome-corner is-tl"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M10 38 C12 22, 22 12, 38 10"
                stroke="#C9A96E"
                strokeWidth="1"
                strokeOpacity="0.65"
                strokeLinecap="round"
              />
              <path
                d="M12 28 C14 20, 22 16, 26 23 C19 25, 16 30, 12 28 Z"
                fill="#1F3A2E"
                fillOpacity="0.88"
              />
              <path
                d="M24 14 C29 10, 36 12, 34 19 C29 18, 25 20, 24 14 Z"
                fill="#2A4B3C"
                fillOpacity="0.88"
              />
              <circle cx="21" cy="21" r="2.5" fill="#9E2429" />
              <circle cx="25" cy="18" r="2.1" fill="#B8292F" />
              <circle cx="25" cy="23" r="1.9" fill="#8E1C21" />
              <path
                d="M44 10 V16 M41 13 H47 M42 11 L46 15 M46 11 L42 15"
                stroke="#C9A96E"
                strokeWidth="1"
                strokeLinecap="round"
                opacity="0.75"
              />
            </svg>

            {/* Bottom-right subtle champagne snowflake & pine sprig */}
            <svg
              className="gz-welcome-corner is-br"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M54 26 C52 42, 42 52, 26 54"
                stroke="#C9A96E"
                strokeWidth="1"
                strokeOpacity="0.65"
                strokeLinecap="round"
              />
              <path
                d="M52 36 C50 44, 42 48, 38 41 C45 39, 48 34, 52 36 Z"
                fill="#1F3A2E"
                fillOpacity="0.85"
              />
              <path
                d="M40 50 C35 54, 28 52, 30 45 C35 46, 39 44, 40 50 Z"
                fill="#2A4B3C"
                fillOpacity="0.85"
              />
              <circle cx="43" cy="43" r="2.3" fill="#9E2429" />
              <circle cx="39" cy="46" r="1.9" fill="#B8292F" />
              <path
                d="M20 48 V54 M17 51 H23 M18 49 L22 53 M22 49 L18 53"
                stroke="#C9A96E"
                strokeWidth="1"
                strokeLinecap="round"
                opacity="0.75"
              />
            </svg>
          </div>
        )}

        <button
          type="button"
          className="gz-welcome-close"
          onClick={handleDismiss}
          aria-label="Close welcome offer"
        >
          ×
        </button>

        <div className="gz-welcome-logo-wrap">
          <img
            src="/images/gazran-logo.png"
            alt="GAZRAN 1998"
            className="gz-welcome-logo-img"
          />
        </div>
        <div className="gz-welcome-rule" aria-hidden="true" />

        {ENABLE_CHRISTMAS_THEME && (
          <div className="gz-welcome-xmas-badge">
            <span aria-hidden="true">✦</span> CHRISTMAS SALE{" "}
            <span aria-hidden="true">✦</span>
          </div>
        )}

        <h2 id="gz-welcome-heading" className="gz-welcome-title">
          {ENABLE_CHRISTMAS_THEME
            ? "ENJOY 10% OFF YOUR ORDER"
            : "ENJOY 10% OFF"}
        </h2>

        <div className="gz-welcome-promo-row">
          <span className="gz-welcome-promo-code">{PROMO_CODE}</span>
          <button
            type="button"
            className={`gz-welcome-copy-btn ${copied ? "is-copied" : ""}`}
            onClick={handleCopyCode}
            aria-label={copied ? "Promo code copied" : "Copy promo code XMAS10"}
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <p className="gz-welcome-helper">
          key in promo code at checkout to get your 10% off
        </p>

        <div className="gz-welcome-countdown" aria-live="off">
          <span className="gz-welcome-countdown-label">
            Ends Sunday, 23:59 SGT
          </span>
          <span className="gz-welcome-countdown-timer">
            {countdown.formatted}
          </span>
        </div>

        <button
          type="button"
          className="gz-welcome-cta"
          onClick={handleDismiss}
        >
          EXPLORE
        </button>
      </div>
    </div>
  );
}
