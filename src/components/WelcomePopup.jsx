import { useState, useEffect } from "react";
import "./WelcomePopup.css";

const WELCOME_POPUP_KEY = "gazran_welcome_popup_closed";

export default function WelcomePopup() {
  const [isOpen, setIsOpen] = useState(() => {
    try {
      return sessionStorage.getItem(WELCOME_POPUP_KEY) !== "true";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const handleDismiss = () => {
    try {
      sessionStorage.setItem(WELCOME_POPUP_KEY, "true");
    } catch {
      // Ignore storage errors
    }
    document.body.style.overflow = "";
    setIsOpen(false);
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

        <p className="gz-welcome-brand">GAZRAN 1998</p>
        <div className="gz-welcome-rule" aria-hidden="true" />

        <span className="gz-welcome-badge">10% DISCOUNT</span>

        <h2 id="gz-welcome-heading" className="gz-welcome-title">
          ENJOY 10% OFF
        </h2>

        <p className="gz-welcome-subtitle">
          Welcome to Gazran 1998 — crafted signature scents across Singapore.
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
