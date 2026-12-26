import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import SantaCap from "../components/SantaCap";
import {
  products1,
  isCartItemOutOfStock,
  isVariantOutOfStock,
  normalizeVariantSize,
} from "../data/products1";
import {
  SHIPPING_RATES,
  SHIPPING_PREF_KEY,
  PROMO_PREF_KEY,
  PROMO_CODE_TARGET,
  XMAS10_EXPIRES_MS,
  XMAS10_EXPIRED_MESSAGE,
  isPromoCodeExpired,
  normalizePromoCode,
  validatePromoCodeInput,
  calculateShippingFee,
  calculateOrderTotals,
  formatSgd,
  formatShippingCost,
  getFreeShippingStatus,
} from "../utils/shipping";
import "./Cart.css";

function readInitialShippingMode() {
  try {
    const saved = localStorage.getItem(SHIPPING_PREF_KEY);
    return saved && SHIPPING_RATES[saved] ? saved : "singapore";
  } catch {
    return "singapore";
  }
}

function readStoredPromoState() {
  try {
    const raw = localStorage.getItem(PROMO_PREF_KEY);
    if (!raw) return { code: "", expired: false };
    if (isPromoCodeExpired(raw)) {
      localStorage.removeItem(PROMO_PREF_KEY);
      return { code: "", expired: true };
    }
    return { code: normalizePromoCode(raw), expired: false };
  } catch {
    return { code: "", expired: false };
  }
}

export default function Cart({
  cart = [],
  cartTotal = 0,
  updateQuantity,
  removeFromCart,
  switchCartItemTo100ml,
}) {
  const navigate = useNavigate();
  const [shippingMode, setShippingMode] = useState(readInitialShippingMode);
  const [initialPromo] = useState(readStoredPromoState);
  const [appliedPromo, setAppliedPromo] = useState(initialPromo.code);
  const [promoInput, setPromoInput] = useState(initialPromo.code);
  const [promoFeedback, setPromoFeedback] = useState(() => {
    if (initialPromo.expired) {
      return { type: "error", text: XMAS10_EXPIRED_MESSAGE };
    }
    return initialPromo.code
      ? {
          type: "success",
          text: `${initialPromo.code} applied — 10% off deducted from your total.`,
        }
      : { type: "", text: "" };
  });

  useEffect(() => {
    const expireActivePromo = () => {
      if (!isPromoCodeExpired(PROMO_CODE_TARGET)) return false;
      let storedExpired = false;
      try {
        storedExpired =
          String(localStorage.getItem(PROMO_PREF_KEY) || "")
            .trim()
            .toUpperCase() === PROMO_CODE_TARGET;
        if (storedExpired) {
          localStorage.removeItem(PROMO_PREF_KEY);
        }
      } catch {
        // Ignore storage errors
      }
      if (appliedPromo === PROMO_CODE_TARGET || storedExpired) {
        setAppliedPromo("");
        setPromoFeedback({ type: "error", text: XMAS10_EXPIRED_MESSAGE });
      }
      return true;
    };

    if (expireActivePromo()) return undefined;

    const remainingMs = XMAS10_EXPIRES_MS - Date.now();
    let timerId = null;
    if (remainingMs > 0 && remainingMs <= 2147483647) {
      timerId = setTimeout(expireActivePromo, remainingMs + 250);
    }

    const intervalId = setInterval(expireActivePromo, 15000);
    const onFocusOrVisible = () => {
      if (document.visibilityState !== "hidden") {
        expireActivePromo();
      }
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    return () => {
      if (timerId) clearTimeout(timerId);
      clearInterval(intervalId);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [appliedPromo]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const oosItems = cart.filter((item) => isCartItemOutOfStock(item));
  const hasOutOfStockItem = oosItems.length > 0;
  const oosWholeProducts = oosItems.filter((item) => {
    const matched = products1.find(
      (p) => (item.id && p.id === item.id) || (item.name && p.name === item.name)
    );
    return isVariantOutOfStock(matched, "100ml");
  });
  const hasWholeProductOos = oosWholeProducts.length > 0;
  const { shippingFee, discountAmount, finalTotal } = calculateOrderTotals(
    shippingMode,
    cartTotal,
    appliedPromo
  );
  const shippingStatus = getFreeShippingStatus(shippingMode, cartTotal);

  const handleShippingModeChange = (mode) => {
    setShippingMode(mode);
    try {
      localStorage.setItem(SHIPPING_PREF_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  };

  const handleApplyPromo = () => {
    const result = validatePromoCodeInput(promoInput);
    if (result.valid) {
      setPromoInput(result.code);
      setAppliedPromo(result.code);
      try {
        localStorage.setItem(PROMO_PREF_KEY, result.code);
      } catch {
        // Ignore storage errors
      }
      setPromoFeedback({
        type: "success",
        text: result.message,
      });
      return;
    }

    setAppliedPromo("");
    try {
      localStorage.removeItem(PROMO_PREF_KEY);
    } catch {
      // Ignore storage errors
    }
    setPromoFeedback({
      type: "error",
      text: result.message,
    });
  };

  const handleRemovePromo = () => {
    setAppliedPromo("");
    setPromoInput("");
    setPromoFeedback({ type: "", text: "" });
    try {
      localStorage.removeItem(PROMO_PREF_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="gz-cart-page">
      {/* Top Luxury Banner */}
      <section className="gz-cart-hero">
        <div className="gz-cart-hero-glow" />
        <p className="gz-cart-kicker">
          <span className="gz-cap-anchor">
            <SantaCap size="sm" />E
          </span>
          xtrait de Parfum • Private Selection
        </p>
        <h1 className="gz-cart-title">
          <span className="gz-cap-anchor">
            <SantaCap size="lg" />Y
          </span>
          OUR FRAGRANCE BAG
        </h1>
        <p className="gz-cart-subtitle">
          <span className="gz-cap-anchor">
            <SantaCap size="sm" variant="para" />Y
          </span>
          {totalItems > 0
            ? `ou have ${totalItems} ${totalItems === 1 ? "bottle" : "bottles"} reserved in your collection.`
            : "our boutique selection is currently awaiting its first signature scent."}
        </p>
      </section>

      <section className="gz-cart-container">
        {cart.length === 0 ? (
          /* Empty Cart State */
          <div className="gz-cart-empty">
            <div className="gz-cart-empty-icon">✦</div>
            <h2>
              <span className="gz-cap-anchor">
                <SantaCap size="md" />Y
              </span>
              our Selection Is Empty
            </h2>
            <p>
              <span className="gz-cap-anchor">
                <SantaCap size="sm" variant="para" />E
              </span>
              xplore our small-batch macerated extraits, aged ouds, and signature reserves crafted since 1998.
            </p>
            <div className="gz-cart-empty-actions">
              <Link to="/shop" className="gz-btn-gold">
                Explore Fragrance Collection
              </Link>
              <Link to="/" className="gz-btn-outline">
                Return to Home
              </Link>
            </div>
          </div>
        ) : (
          /* Active Cart Layout */
          <div className="gz-cart-grid">
            {/* Left Column: Cart Items */}
            <div className="gz-cart-items-col">
              <div className="gz-cart-list-header">
                <span>Fragrance Selection ({totalItems})</span>
                <Link to="/shop" className="gz-continue-link">
                  + Continue Shopping
                </Link>
              </div>

              <div className="gz-cart-list">
                {cart.map((item) => {
                  const lineTotal = Number(
                    (Number(item.price) * Number(item.quantity)).toFixed(2)
                  );
                  const isItemOos = isCartItemOutOfStock(item);
                  const is10mlVariant =
                    normalizeVariantSize(
                      item.selectedSize || item.variant || item.size || "100ml"
                    ) === "10ml";
                  const matchedProduct = products1.find(
                    (p) =>
                      (item.id && p.id === item.id) ||
                      (item.name && p.name === item.name)
                  );
                  const canSwitchTo100ml =
                    isItemOos &&
                    is10mlVariant &&
                    !isVariantOutOfStock(matchedProduct, "100ml");

                  return (
                    <article
                      key={`${item.id}-${item.selectedSize}`}
                      className={`gz-cart-item ${isItemOos ? "is-oos-item" : ""}`}
                    >
                      <div className="gz-cart-item-img-wrap">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="gz-cart-item-img"
                        />
                      </div>

                      <div className="gz-cart-item-details">
                        <div className="gz-cart-item-top">
                          <div>
                            <p className="gz-cart-item-meta">
                              Extrait de Parfum • {item.selectedSize || "100ml"}
                              {isItemOos && (
                                <span className="gz-cart-oos-badge">
                                  Out of Stock
                                </span>
                              )}
                            </p>
                            <h3 className="gz-cart-item-name">{item.name}</h3>
                            {canSwitchTo100ml &&
                              typeof switchCartItemTo100ml === "function" && (
                                <button
                                  type="button"
                                  className="gz-cart-switch-btn"
                                  onClick={() =>
                                    switchCartItemTo100ml(
                                      item.id,
                                      item.selectedSize
                                    )
                                  }
                                >
                                  Switch to 100ml
                                </button>
                              )}
                          </div>
                          <button
                            type="button"
                            className="gz-cart-remove"
                            onClick={() =>
                              removeFromCart(item.id, item.selectedSize)
                            }
                            aria-label={`Remove ${item.name}`}
                            title="Remove item"
                          >
                            ✕
                          </button>
                        </div>

                        <div className="gz-cart-item-bottom">
                          {/* Quantity Stepper */}
                          <div className="gz-qty-control" role="group" aria-label="Quantity">
                            <button
                              type="button"
                              className="gz-qty-btn"
                              onClick={() =>
                                updateQuantity(item.id, item.selectedSize, -1)
                              }
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="gz-qty-value">{item.quantity}</span>
                            <button
                              type="button"
                              className="gz-qty-btn"
                              disabled={isItemOos}
                              aria-disabled={isItemOos}
                              title={
                                isItemOos
                                  ? "Out of stock item quantity cannot be increased"
                                  : "Increase quantity"
                              }
                              onClick={() => {
                                if (isItemOos) return;
                                updateQuantity(item.id, item.selectedSize, 1);
                              }}
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          {/* Unit & Line Pricing */}
                          <div className="gz-cart-item-pricing">
                            <span className="gz-unit-price">
                              {formatSgd(item.price)} each
                            </span>
                            <strong className="gz-line-total">
                              {formatSgd(lineTotal)}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Order Summary */}
            <aside className="gz-cart-summary">
              <div className="gz-summary-header">
                <div className="gz-summary-heading-group">
                  <h2 className="gz-summary-title">
                    <span className="gz-cap-anchor">
                      <SantaCap size="md" />O
                    </span>
                    rder Summary
                  </h2>
                  <span className="gz-summary-kicker">
                    1998 Reserve Concierge
                  </span>
                </div>
                <div className="gz-summary-monogram-box">
                  <img
                    src="/images/gr-logo.png"
                    alt="GAZRAN 1998"
                    className="gz-summary-monogram"
                  />
                </div>
              </div>

              <div className="gz-summary-rows">
                <div className="gz-summary-row">
                  <span>
                    Subtotal ({totalItems} {totalItems === 1 ? "item" : "items"})
                  </span>
                  <strong>{formatSgd(cartTotal)}</strong>
                </div>

                <div
                  className="gz-cart-shipping-picker"
                  role="radiogroup"
                  aria-label="Shipping or Pickup Method"
                >
                  {["singapore", "pickup"].map((modeKey) => {
                    const rate = SHIPPING_RATES[modeKey];
                    const modeFee = calculateShippingFee(modeKey, cartTotal);
                    return (
                      <button
                        key={modeKey}
                        type="button"
                        role="radio"
                        aria-checked={shippingMode === modeKey}
                        onClick={() => handleShippingModeChange(modeKey)}
                        className={`gz-cart-ship-pill ${
                          shippingMode === modeKey ? "active" : ""
                        }`}
                      >
                        <span>{rate.label}</span>
                        <strong>
                          {modeFee === 0 ? "Free" : `SGD $${rate.baseFee}`}
                        </strong>
                      </button>
                    );
                  })}
                </div>

                <div className="gz-summary-row">
                  <span>{SHIPPING_RATES[shippingMode].label}</span>
                  <span>
                    {shippingFee === 0 ? (
                      <strong className="gz-free-tag">Free</strong>
                    ) : (
                      <strong>{formatShippingCost(shippingFee)}</strong>
                    )}
                  </span>
                </div>

                {/* Promo Code Box (Both Delivery & Pickup) */}
                <div className="gz-cart-promo-box">
                  <label htmlFor="gz-cart-promo-input" className="gz-cart-promo-label">
                    Promo Code
                  </label>
                  <div className="gz-cart-promo-row">
                    <input
                      id="gz-cart-promo-input"
                      type="text"
                      className="gz-cart-promo-input"
                      placeholder="Enter XMAS10"
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value);
                        if (promoFeedback.text) {
                          setPromoFeedback({ type: "", text: "" });
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleApplyPromo();
                        }
                      }}
                    />
                    {appliedPromo ? (
                      <button
                        type="button"
                        className="gz-cart-promo-btn is-remove"
                        onClick={handleRemovePromo}
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="gz-cart-promo-btn"
                        onClick={handleApplyPromo}
                      >
                        Apply
                      </button>
                    )}
                  </div>
                  {promoFeedback.text && (
                    <p
                      className={`gz-cart-promo-feedback is-${promoFeedback.type}`}
                    >
                      {promoFeedback.text}
                    </p>
                  )}
                </div>

                {discountAmount > 0 && (
                  <div className="gz-summary-row gz-cart-discount-row">
                    <span>Promo ({appliedPromo} — 10% OFF)</span>
                    <strong>-{formatSgd(discountAmount)}</strong>
                  </div>
                )}

                <p
                  className={`gz-shipping-hint ${
                    shippingStatus.qualified ? "is-free" : ""
                  }`}
                >
                  {shippingStatus.message}
                </p>
              </div>

              <div className="gz-summary-divider" />

              <div className="gz-summary-total">
                <span>Estimated Total</span>
                <strong>{formatSgd(finalTotal)}</strong>
              </div>

              {hasOutOfStockItem ? (
                <div className="gz-cart-oos-blocker" role="alert">
                  {hasWholeProductOos ? (
                    <p>
                      The following fragrance{oosWholeProducts.length > 1 ? "s are" : " is"}{" "}
                      currently out of stock:{" "}
                      <strong>
                        {oosWholeProducts.map((item) => item.name).join(", ")}
                      </strong>
                      . Please remove{" "}
                      {oosWholeProducts.length > 1 ? "them" : "it"} before proceeding to
                      checkout.
                    </p>
                  ) : (
                    <p>
                      Your bag contains an out-of-stock <strong>10ml</strong> bottle.
                      Please remove the 10ml item or switch it to <strong>100ml</strong>{" "}
                      before proceeding to checkout.
                    </p>
                  )}
                  <button
                    type="button"
                    className="gz-checkout-cta is-disabled"
                    disabled
                  >
                    {hasWholeProductOos
                      ? "Checkout Unavailable (Item Out of Stock)"
                      : "Checkout Unavailable (10ml Out of Stock)"}
                  </button>
                </div>
              ) : (
                <Link to="/checkout" className="gz-checkout-cta">
                  Proceed to Checkout →
                </Link>
              )}

              <div className="gz-boutique-note">
                <div
                  className="gz-cart-policy-box"
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate("/privacy-policy")}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      navigate("/privacy-policy");
                    }
                  }}
                >
                  <p>
                    <strong>Order & Payment Policy:</strong> Please review our{" "}
                    <Link
                      to="/privacy-policy"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Privacy Policy
                    </Link>{" "}
                    for payment proof handling, invoice storage, and WhatsApp order
                    confirmation details.
                  </p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </section>
    </div>
  );
}
