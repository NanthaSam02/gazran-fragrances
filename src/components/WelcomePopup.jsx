import { useState, useEffect, useRef } from "react";
import { PROMO_CODE_TARGET } from "../utils/shipping";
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
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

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

  if (!isOpen) return null;

  return (
    <div
      className="gz-welcome-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gz-welcome-heading"
    >
      <div className="gz-welcome-card">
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

        <h2 id="gz-welcome-heading" className="gz-welcome-title">
          ENJOY 5% OFF YOUR ORDER
        </h2>

        <div className="gz-welcome-promo-row">
          <span className="gz-welcome-promo-code">{PROMO_CODE}</span>
          <button
            type="button"
            className={`gz-welcome-copy-btn ${copied ? "is-copied" : ""}`}
            onClick={handleCopyCode}
            aria-label={copied ? "Promo code copied" : `Copy promo code ${PROMO_CODE}`}
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <p className="gz-welcome-helper">
          key in promo code at checkout to get your 5% off
        </p>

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
