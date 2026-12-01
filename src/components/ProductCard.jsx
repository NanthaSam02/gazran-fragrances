import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import "./ProductCard.css";

export default function ProductCard({ product, addToCart }) {
  const [added, setAdded] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    addToCart(product, "100ml", 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  const handleNotesToggle = (e) => {
    e.stopPropagation();
    setShowNotes((prev) => !prev);
  };

  const handleOpenPreview = (e) => {
    e.stopPropagation();
    if (showNotes && product.notesImage) {
      setPreviewOpen(true);
    }
  };

  const handleClosePreview = () => {
    setPreviewOpen(false);
  };

  useEffect(() => {
    if (!previewOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setPreviewOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [previewOpen]);

  const unitPrice = product.prices?.["100ml"] ?? product.price ?? 0;

  return (
    <>
      <div className={`gz-card ${showNotes ? "show-notes" : ""}`}>
        <div
          className={`gz-card-img-box ${showNotes && product.notesImage ? "can-preview" : ""}`}
          onClick={handleOpenPreview}
        >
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

          {product.notesImage && (
            <img
              src={product.notesImage}
              alt={`${product.name} — fragrance notes pyramid`}
              loading="lazy"
              decoding="async"
              className="gz-card-img notes"
            />
          )}

          {showNotes && product.notesImage && (
            <button
              type="button"
              onClick={handleOpenPreview}
              className="gz-notes-preview-btn"
              aria-label={`Open full-size fragrance notes for ${product.name}`}
            >
              <span className="gz-preview-icon" aria-hidden="true">⤢</span>
              <span>Preview</span>
            </button>
          )}

          {product.notesImage && (
            <button
              type="button"
              onClick={handleNotesToggle}
              aria-pressed={showNotes}
              className={`gz-notes-toggle ${showNotes ? "is-active" : ""}`}
            >
              {showNotes ? "Bottle" : "Notes"}
            </button>
          )}

          {/* Bottom-Right Animated '+' Button (Covers Watermark & Adds to Cart) */}
         <button
          type="button"
          onClick={handleQuickAdd}
          className={`gz-corner-plus ${added ? "is-added" : ""}`}
          title="Add 100ml to Cart"
          aria-label={`Add ${product.name} (100ml) to Cart`}
        >
          <span className="gz-plus-icon">{added ? "✓" : "+"}</span>
        </button>
        </div>

        <div className="gz-card-info">
          <p className="gz-card-kicker">{product.kicker}</p>
          <h3 className="gz-card-title">{product.name}</h3>
          {Number(product.ratingCount) > 0 && (
            <div className="gz-card-stars">
              {product.stars || "★★★★★"}
            </div>
          )}
          <p className="gz-card-price">
            ${Number(unitPrice).toFixed(2)}
          </p>
        </div>
      </div>

      {previewOpen &&
        product.notesImage &&
        createPortal(
          <div
            className="gz-notes-modal-backdrop"
            onClick={handleClosePreview}
            role="dialog"
            aria-modal="true"
            aria-label={`${product.name} Fragrance Notes`}
          >
            <div
              className="gz-notes-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="gz-notes-modal-header">
                <div className="gz-notes-modal-heading">
                  <span className="gz-notes-modal-kicker">Fragrance Notes</span>
                  <h4 className="gz-notes-modal-title">{product.name}</h4>
                </div>
                <button
                  type="button"
                  onClick={handleClosePreview}
                  className="gz-notes-modal-close"
                  aria-label="Close full-size notes preview"
                >
                  ✕
                </button>
              </div>

              <div className="gz-notes-modal-body">
                <img
                  src={product.notesImage}
                  alt={`${product.name} full fragrance notes`}
                  className="gz-notes-modal-img"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}