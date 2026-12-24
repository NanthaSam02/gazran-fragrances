import { ENABLE_CHRISTMAS_THEME } from "../config/seasonalTheme";

/**
 * Decorative red-and-white Santa cap overlay anchored to the start of headings,
 * eyebrows, or opening paragraphs when ENABLE_CHRISTMAS_THEME is enabled.
 */
export default function SantaCap({ size = "md", variant = "heading" }) {
  if (!ENABLE_CHRISTMAS_THEME) return null;

  return (
    <span
      className={`gz-santa-cap size-${size} ${
        variant === "para" ? "is-para" : ""
      }`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="gz-santa-cap-svg"
      >
        {/* Soft crimson cap crown */}
        <path
          d="M6 19 C8 8, 17 3, 28 7 C24 9, 25 14, 29 16 C23 15, 16 17, 15 19 Z"
          fill="#B8292F"
          stroke="#8E1C21"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <path
          d="M9 17 C11 10, 17 6, 24 7.5"
          stroke="#D7484E"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        />
        {/* Fluffy white fur brim */}
        <rect
          x="3"
          y="17.5"
          width="21"
          height="6.2"
          rx="3.1"
          fill="#FCF9F3"
          stroke="#D8C8AE"
          strokeWidth="0.9"
        />
        {/* Pom-pom at cap tip */}
        <circle
          cx="30"
          cy="16"
          r="3.6"
          fill="#FCF9F3"
          stroke="#D8C8AE"
          strokeWidth="0.9"
        />
      </svg>
    </span>
  );
}
