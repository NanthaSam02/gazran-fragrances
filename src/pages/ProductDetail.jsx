import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { useParams, Link } from "react-router-dom";
import { products1, getProductSlug, isVariantOutOfStock } from "../data/products1";
import { formatSgd } from "../utils/shipping";
import "./ProductDetail.css";
import { useNavigate } from "react-router-dom";

const COLLECTION_LABELS = {
  "own-creations": "Own Creations",
  "inspired-edition": "Inspired Edition",
  "1998-reserve": "1998 Reserve",
  "coming-soon": "Upcoming Release",
};

export default function ProductDetail({ addToCart }) {
  const { slug } = useParams();
  const normalizedSlug = (slug || "").toLowerCase();

  const product = products1.find(
    (p) =>
      getProductSlug(p) === normalizedSlug ||
      String(p.id).toLowerCase() === normalizedSlug
  );

  const galleryItems = useMemo(
    () =>
      product
        ? [
            product.notesImage && {
              key: "page-2",
              label: "Notes & Preview",
              src: product.notesImage,
              alt: `${product.name} — fragrance notes and preview`,
            },
            product.image && {
              key: "page-1",
              label: "Bottle Front",
              src: product.image,
              alt: `${product.name} — Gazran 1998 Extrait de Parfum bottle`,
            },
            product.hoverImage && {
              key: "page-3",
              label: "Presentation",
              src: product.hoverImage,
              alt: `${product.name} — fragrance presentation`,
            },
          ].filter(Boolean)
        : [],
    [product]
  );

  const navigate = useNavigate();

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/shop");
    }
  };
  
  const [galleryState, setGalleryState] = useState({
    slug: normalizedSlug,
    key: "page-2",
  });
  const [sizeState, setSizeState] = useState({
    slug: normalizedSlug,
    size: "100ml",
  });
  const [added, setAdded] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const touchStartXRef = useRef(null);
  const touchStartYRef = useRef(null);

  const activeKey =
    galleryState.slug === normalizedSlug ? galleryState.key : "page-2";
  const selectedSize =
    sizeState.slug === normalizedSlug ? sizeState.size : "100ml";

  const activeIdx = Math.max(
    0,
    galleryItems.findIndex((g) => g.key === activeKey)
  );
  const activeMedia = galleryItems[activeIdx] || galleryItems[0];

  const stepGallery = useCallback(
    (delta) => {
      if (galleryItems.length <= 1) return;
      const nextIdx =
        (activeIdx + delta + galleryItems.length) % galleryItems.length;
      setGalleryState({
        slug: normalizedSlug,
        key: galleryItems[nextIdx].key,
      });
    },
    [activeIdx, galleryItems, normalizedSlug]
  );

  useEffect(() => {
    if (!previewOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setPreviewOpen(false);
      } else if (e.key === "ArrowLeft") {
        stepGallery(-1);
      } else if (e.key === "ArrowRight") {
        stepGallery(1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [previewOpen, stepGallery]);

  const handleTouchStart = (e) => {
    const t = e.touches?.[0];
    if (!t) return;
    touchStartXRef.current = t.clientX;
    touchStartYRef.current = t.clientY;
  };

  const handleTouchEnd = (e) => {
    const startX = touchStartXRef.current;
    const startY = touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    if (startX === null || startY === null) return;

    const t = e.changedTouches?.[0];
    if (!t) return;
    const dx = t.clientX - startX;
    const dy = t.clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      stepGallery(dx < 0 ? 1 : -1);
    }
  };

  if (!product) {
    return (
      <div className="gz-pd-page">
        <div className="gz-pd-not-found">
          <p className="gz-pd-kicker">GAZRAN 1998</p>
          <h1>Fragrance Not Found</h1>
          <p>The fragrance you requested could not be found in our collection.</p>
          <Link to="/shop" className="gz-pd-back-btn">
            ← Back to All Fragrances
          </Link>
        </div>
      </div>
    );
  }

  const isComingSoon = Boolean(product.comingSoon);
  const has100ml = Boolean(!isComingSoon && Number(product.prices?.["100ml"]) > 0);
  const has10ml = Boolean(!isComingSoon && Number(product.prices?.["10ml"]) > 0);
  const resolvedSize = has10ml && selectedSize === "10ml" ? "10ml" : "100ml";
  const activePrice = isComingSoon
    ? null
    : product.prices?.[resolvedSize] ?? product.price ?? null;
  const hasPrice = !isComingSoon && activePrice !== null && Number(activePrice) > 0;
  const is100mlOutOfStock =
    !isComingSoon && isVariantOutOfStock(product, "100ml");
  const is10mlOutOfStock =
    !isComingSoon && isVariantOutOfStock(product, "10ml");
  const isSelectedOutOfStock =
    !isComingSoon && isVariantOutOfStock(product, resolvedSize);

  const handleAdd = () => {
    if (isComingSoon || !hasPrice || isSelectedOutOfStock) return;
    addToCart(product, resolvedSize, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const fullParagraphs =
    typeof product.fullDescription === "string" &&
    product.fullDescription.trim().length > 0
      ? product.fullDescription
          .trim()
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean)
      : [];

  return (
    <div className="gz-pd-page">
      <div className="gz-pd-wrap">
    <div className="gz-pd-topbar">
          <button
            type="button"
            onClick={handleBack}
            className="gz-pd-topbar-back-btn"
          >
            ← BACK
          </button>
        </div>

        <div className="gz-pd-grid">
          {/* Left Column: Unified Stage with Arrows, Swipe, Preview & In-Frame Thumbnails */}
          <div className="gz-pd-gallery">
            <div className="gz-pd-stage-card">
              <div
                className={`gz-pd-main-frame ${isComingSoon ? "is-coming-soon" : ""}`}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {isComingSoon && (
                  <span className="gz-pd-coming-badge">COMING SOON</span>
                )}
                {!isComingSoon && isSelectedOutOfStock && (
                  <span className="gz-pd-coming-badge is-oos">OUT OF STOCK</span>
                )}

                {activeMedia && (
                  <button
                    type="button"
                    className="gz-pd-preview-btn"
                    onClick={() => setPreviewOpen(true)}
                    aria-label={`Preview ${product.name} (${activeMedia.label})`}
                  >
                    <span aria-hidden="true">⤢</span>
                    <span>PREVIEW</span>
                  </button>
                )}

                {galleryItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="gz-pd-arrow left"
                      onClick={() => stepGallery(-1)}
                      aria-label="Previous image"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className="gz-pd-arrow right"
                      onClick={() => stepGallery(1)}
                      aria-label="Next image"
                    >
                      ›
                    </button>
                  </>
                )}

                {activeMedia && (
                  <img
                    src={activeMedia.src}
                    alt={activeMedia.alt}
                    onClick={() => setPreviewOpen(true)}
                    className="gz-pd-main-img"
                  />
                )}
              </div>

              {galleryItems.length > 1 && (
                <div className="gz-pd-inframe-footer">
                  <div
                    className="gz-pd-thumbs"
                    role="tablist"
                    aria-label="Product Images"
                  >
                    {galleryItems.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        role="tab"
                        aria-selected={activeMedia?.key === item.key}
                        onClick={() =>
                          setGalleryState({
                            slug: normalizedSlug,
                            key: item.key,
                          })
                        }
                        className={`gz-pd-thumb-btn ${
                          activeMedia?.key === item.key ? "active" : ""
                        }`}
                      >
                        <img src={item.src} alt={item.label} />
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Title, Scent Family, Aligned Price/Sizes, Description */}
          <div className="gz-pd-info">
            <div className="gz-pd-meta-head">
              <span className="gz-pd-kicker">
                {COLLECTION_LABELS[product.category] || "Gazran 1998"}
              </span>
              {product.sku && <span className="gz-pd-sku">{product.sku}</span>}
            </div>

            <h1 className="gz-pd-title">{product.name}</h1>

            {product.websiteTitle && (
              <p className="gz-pd-website-title">{product.websiteTitle}</p>
            )}

            {!isComingSoon && product.scentFamily && (
              <div className="gz-pd-scent-row">
                <span className="gz-pd-scent-label">Scent Family</span>
                <span className="gz-pd-scent-pill">{product.scentFamily}</span>
              </div>
            )}

            {isComingSoon ? (
              <div className="gz-pd-coming-box">
                <span className="gz-pd-coming-status">COMING SOON</span>
                <p>
                  This upcoming Gazran 1998 release is currently in preparation.
                  Explore our available collection or inquire at our Singapore
                  showroom.
                </p>
                <button
                  type="button"
                  disabled
                  className="gz-pd-add-btn disabled"
                >
                  COMING SOON
                </button>
              </div>
            ) : (
              <div className="gz-pd-purchase-box">
                <div className="gz-pd-purchase-top">
                  {has100ml && (
                    <div
                      className="gz-pd-sizes"
                      role="group"
                      aria-label={`Select size for ${product.name}`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setSizeState({ slug: normalizedSlug, size: "100ml" })
                        }
                        className={`gz-pd-size-btn ${
                          is100mlOutOfStock ? "is-oos " : ""
                        }${resolvedSize === "100ml" ? "active" : ""}`}
                      >
                        <span>100 mL</span>
                        <strong>{formatSgd(product.prices["100ml"])}</strong>
                      </button>

                      {has10ml && (
                        <button
                          type="button"
                          onClick={() =>
                            setSizeState({ slug: normalizedSlug, size: "10ml" })
                          }
                          className={`gz-pd-size-btn ${
                            is10mlOutOfStock ? "is-oos " : ""
                          }${resolvedSize === "10ml" ? "active" : ""}`}
                        >
                          <span>10 mL</span>
                          <strong>{formatSgd(product.prices["10ml"])}</strong>
                        </button>
                      )}
                    </div>
                  )}

                  {hasPrice && (
                    isSelectedOutOfStock ? (
                      <div className="gz-pd-oos-price-wrap">
                        <span className="gz-pd-price-display is-struck">
                          {formatSgd(activePrice)}
                        </span>
                        <span className="gz-pd-oos-pill">Out of Stock</span>
                      </div>
                    ) : (
                      <div className="gz-pd-price-display">
                        {formatSgd(activePrice)}
                      </div>
                    )
                  )}
                </div>

                <div className="gz-pd-actions">
                  <button
                    type="button"
                    onClick={handleAdd}
                    disabled={isSelectedOutOfStock}
                    aria-disabled={isSelectedOutOfStock}
                    className={`gz-pd-add-btn ${added ? "is-added" : ""} ${
                      isSelectedOutOfStock ? "disabled" : ""
                    }`}
                  >
                    {isSelectedOutOfStock
                      ? `OUT OF STOCK — ${resolvedSize.toUpperCase()}`
                      : added
                      ? `ADDED (${resolvedSize.toUpperCase()}) ✓`
                      : `ADD TO CART — ${resolvedSize.toUpperCase()}`}
                  </button>
                  <Link to="/cart" className="gz-pd-cart-link">
                    VIEW BAG →
                  </Link>
                </div>
              </div>
            )}

            {/* Product Description Section */}
            <div className="gz-pd-desc-box">
              <h2>Fragrance Story &amp; Concept</h2>
              {fullParagraphs.length > 0 ? (
                <div className="gz-pd-desc-paragraphs">
                  {fullParagraphs.map((para, idx) => {
                    const isSignoff = /master perfumer imraan ghazali/i.test(
                      para
                    );
                    return (
                      <p
                        key={idx}
                        className={isSignoff ? "gz-pd-signoff" : ""}
                      >
                        {para}
                      </p>
                    );
                  })}
                </div>
              ) : (
                product.description && (
                  <p className="gz-pd-desc-summary">{product.description}</p>
                )
              )}
            </div>
          </div>
        </div>
      </div>

      {previewOpen &&
        activeMedia &&
        createPortal(
          <div
            className="gz-pd-modal-backdrop"
            onClick={() => setPreviewOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label={`${product.name} Full Preview`}
          >
            <div
              className="gz-pd-modal-card"
              onClick={(e) => e.stopPropagation()}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="gz-pd-modal-head">
                <div className="gz-pd-modal-title-group">
                  <span className="gz-pd-modal-kicker">
                    {activeMedia.label} ({activeIdx + 1}/{galleryItems.length})
                  </span>
                  <h3 className="gz-pd-modal-title">{product.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="gz-pd-modal-close"
                  aria-label="Close full-size preview"
                >
                  ×
                </button>
              </div>

              <div className="gz-pd-modal-stage">
                {galleryItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="gz-pd-arrow left"
                      onClick={() => stepGallery(-1)}
                      aria-label="Previous preview image"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      className="gz-pd-arrow right"
                      onClick={() => stepGallery(1)}
                      aria-label="Next preview image"
                    >
                      ›
                    </button>
                  </>
                )}
                <img
                  src={activeMedia.src}
                  alt={activeMedia.alt}
                  className="gz-pd-modal-img"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
