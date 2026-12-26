import { useState } from "react";
import { Link } from "react-router-dom";
import { getProductSlug, isVariantOutOfStock } from "../data/products1";
import { ENABLE_CHRISTMAS_THEME } from "../config/seasonalTheme";
import "./ProductCard.css";

export default function ProductCard({ product, addToCart }) {
  const [added, setAdded] = useState(false);
  const [selectedSize, setSelectedSize] = useState("100ml");

  const isComingSoon = Boolean(product.comingSoon);
  const has10ml = Boolean(!isComingSoon && Number(product.prices?.["10ml"]) > 0);
  const activeSize = has10ml && selectedSize === "10ml" ? "10ml" : "100ml";
  const rawPrice = isComingSoon
    ? null
    : product.prices?.[activeSize] ?? product.price ?? null;
  const hasPrice = !isComingSoon && rawPrice !== null && Number(rawPrice) > 0;
  const is100mlOutOfStock =
    !isComingSoon && isVariantOutOfStock(product, "100ml");
  const is10mlOutOfStock =
    !isComingSoon && isVariantOutOfStock(product, "10ml");
  const isSelectedOutOfStock =
    !isComingSoon && isVariantOutOfStock(product, activeSize);
  const detailPath = `/product/${getProductSlug(product)}`;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isComingSoon || !hasPrice || isSelectedOutOfStock) return;
    addToCart(product, activeSize, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div
      className={`gz-card ${isComingSoon ? "is-coming-soon" : ""} ${
        isSelectedOutOfStock ? "is-variant-oos" : ""
      }`}
    >
      <div className="gz-card-img-box">
        <Link
          to={detailPath}
          className="gz-card-img-link"
          aria-label={`View details for ${product.name}`}
        >
          {isComingSoon && (
            <span className="gz-coming-soon-badge">COMING SOON</span>
          )}
          {isSelectedOutOfStock && (
            <span className="gz-oos-badge">OUT OF STOCK</span>
          )}
          {ENABLE_CHRISTMAS_THEME &&
            !isComingSoon &&
            !isSelectedOutOfStock &&
            product.category === "own-creations" && (
              <span className="gz-festive-gift-badge">Festive Gift Pick</span>
            )}

          <img
            src={product.image}
            alt={`${product.name} — Gazran 1998 Extrait de Parfum bottle`}
            loading="lazy"
            decoding="async"
            className="gz-card-img front"
          />
          <img
            src={product.hoverImage || product.image}
            alt={`${product.name} — fragrance presentation`}
            loading="lazy"
            decoding="async"
            className="gz-card-img hover"
          />
        </Link>

        {/* Bottom-Right Add to Cart for active products only */}
        {!isComingSoon && (
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={isSelectedOutOfStock}
            aria-disabled={isSelectedOutOfStock}
            className={`gz-corner-plus ${added ? "is-added" : ""} ${
              isSelectedOutOfStock ? "is-disabled" : ""
            }`}
            title={
              isSelectedOutOfStock
                ? `${activeSize} is currently Out of Stock`
                : `Add ${activeSize} to Cart`
            }
            aria-label={
              isSelectedOutOfStock
                ? `${product.name} (${activeSize}) is Out of Stock`
                : `Add ${product.name} (${activeSize}) to Cart`
            }
          >
            <span className="gz-plus-icon">{added ? "✓" : "+"}</span>
          </button>
        )}
      </div>

      <div className="gz-card-info">
        <p className="gz-card-kicker">
          {isComingSoon ? "Coming Soon" : product.kicker}
        </p>
        <h3 className="gz-card-title">
          <Link to={detailPath} className="gz-card-title-link">
            {product.name}
          </Link>
        </h3>
        {!isComingSoon && product.scentFamily && (
          <p className="gz-card-scent">{product.scentFamily}</p>
        )}
        {Number(product.ratingCount) > 0 && (
          <div className="gz-card-stars">{product.stars || "★★★★★"}</div>
        )}
        {has10ml && (
          <div
            className="gz-card-sizes"
            role="group"
            aria-label={`Select size for ${product.name}`}
          >
            <button
              type="button"
              className={`gz-size-pill ${is100mlOutOfStock ? "is-oos " : ""}${
                activeSize === "100ml" ? "active" : ""
              }`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedSize("100ml");
              }}
            >
              100 mL
            </button>
            <button
              type="button"
              className={`gz-size-pill ${is10mlOutOfStock ? "is-oos " : ""}${
                activeSize === "10ml" ? "active" : ""
              }`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedSize("10ml");
              }}
            >
              10 mL
            </button>
          </div>
        )}
        {hasPrice && (
          isSelectedOutOfStock ? (
            <div className="gz-card-oos-price-row">
              <span className="gz-card-price is-struck">
                SGD ${Number(rawPrice).toFixed(2)}
              </span>
              <span className="gz-card-oos-tag">Out of Stock</span>
            </div>
          ) : (
            <p className="gz-card-price">SGD ${Number(rawPrice).toFixed(2)}</p>
          )
        )}
      </div>
    </div>
  );
}
