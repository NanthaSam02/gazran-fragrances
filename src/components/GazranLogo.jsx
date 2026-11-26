import React from "react";
import { Link } from "react-router-dom";

export default function GazranLogo({ to = "/", className = "" }) {
  return (
    <Link
      to={to}
      className={`gz-brand-logo ${className}`}
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        textDecoration: "none",
        lineHeight: 1.05,
        color: "var(--gz-espresso, #33251F)",
      }}
    >
      <span
        style={{
          fontFamily: "var(--gz-font-heading, 'Cormorant Garamond', serif)",
          fontWeight: 700,
          fontSize: "24px",
          letterSpacing: "0.22em",
          textTransform: "uppercase",
        }}
      >
        GAZRAN
      </span>
      <span
        style={{
          fontFamily: "var(--gz-font-body, 'Plus Jakarta Sans', sans-serif)",
          fontWeight: 500,
          fontSize: "11px",
          letterSpacing: "0.3em",
          marginTop: "2px",
          color: "var(--gz-antique-gold, #B4935B)",
        }}
      >
        1998
      </span>
    </Link>
  );
}