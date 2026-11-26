import { useState } from "react";
import "./ProductCard.css";

export default function ProductCard({ product, addToCart }) {
  const [added, setAdded] = useState(false);

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    addToCart(product, "100ml", 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="gz-card">
      <div className="gz-card-img-box">
        <img
          src={product.image}
          alt={product.name}
          className="gz-card-img front"
        />
        <img
          src={product.hoverImage || product.image}
          alt={`${product.name} hover`}
          className="gz-card-img hover"
        />

        {/* Bottom-Right Animated '+' Button (Covers Watermark & Adds to Cart) */}
        <button
          type="button"
          onClick={handleQuickAdd}
          className={`gz-corner-plus ${added ? "is-added" : ""}`}
          title="Add to Cart"
          aria-label="Add to Cart"
        >
          <span className="gz-plus-icon">{added ? "✓" : "+"}</span>
        </button>
      </div>

      <div className="gz-card-info">
        <p className="gz-card-kicker">{product.kicker}</p>
        <h3 className="gz-card-title">{product.name}</h3>
        <div className="gz-card-stars">☆☆☆☆☆</div>
        <p className="gz-card-price">
          ${product.prices["100ml"].toFixed(2)}
        </p>
      </div>
    </div>
  );
}