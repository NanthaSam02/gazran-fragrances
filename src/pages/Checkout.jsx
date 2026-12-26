import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import SantaCap from "../components/SantaCap";
import {
  products1,
  isCartItemOutOfStock,
  isVariantOutOfStock,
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
  calculateOrderTotals,
  formatSgd,
  formatShippingCost,
  getFreeShippingStatus,
} from "../utils/shipping";
import "./Checkout.css";

const BOUTIQUE_ADDRESS =
  "1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628";
const CHECKOUT_DRAFT_KEY = "gz_checkout_draft_v1";

function readInitialShippingMode() {
  try {
    const saved = localStorage.getItem(SHIPPING_PREF_KEY);
    if (saved && SHIPPING_RATES[saved]) return saved;
  } catch {
    // Ignore storage errors
  }
  return "singapore";
}

function readInitialPromoState() {
  try {
    const saved = localStorage.getItem(PROMO_PREF_KEY);
    if (!saved) return { code: "", expired: false };
    if (isPromoCodeExpired(saved)) {
      localStorage.removeItem(PROMO_PREF_KEY);
      return { code: "", expired: true };
    }
    return { code: normalizePromoCode(saved), expired: false };
  } catch {
    return { code: "", expired: false };
  }
}

function readDraftCustomer() {
  try {
    const raw = localStorage.getItem(CHECKOUT_DRAFT_KEY);
    if (!raw) {
      return { email: "", name: "", phone: "", address: "", apartment: "" };
    }
    const parsed = JSON.parse(raw);
    return {
      email: parsed?.email || "",
      name: parsed?.name || "",
      phone: parsed?.phone || "",
      address: parsed?.address || "",
      apartment: parsed?.apartment || "",
    };
  } catch {
    return { email: "", name: "", phone: "", address: "", apartment: "" };
  }
}

function generateOrderId() {
  return `INV-GZ-${Date.now().toString().slice(-6)}`;
}

function getItemScentFamily(item) {
  if (item?.scentFamily) return item.scentFamily;
  const matched = products1.find(
    (p) => (item?.id && p.id === item.id) || (item?.name && p.name === item.name)
  );
  return matched?.scentFamily || "";
}

function Checkout({ cart, cartTotal }) {
  const [shippingMode, setShippingMode] = useState(readInitialShippingMode);
  const [initialPromo] = useState(readInitialPromoState);
  const [appliedPromo, setAppliedPromo] = useState(initialPromo.code);
  const [customer, setCustomer] = useState(readDraftCustomer);
  const [errorMsg, setErrorMsg] = useState(() =>
    initialPromo.expired ? XMAS10_EXPIRED_MESSAGE : ""
  );
  const [isCreatingPayment, setIsCreatingPayment] = useState(false);

  const isPickup = shippingMode === "pickup";
  const fulfillmentMode = isPickup ? "pickup" : "delivery";
  const activeRate = SHIPPING_RATES[shippingMode] || SHIPPING_RATES.singapore;
  const oosItems = (cart || []).filter((item) => isCartItemOutOfStock(item));
  const hasOutOfStockItem = oosItems.length > 0;
  const oosWholeProducts = oosItems.filter((item) => {
    const matched = products1.find(
      (p) => (item.id && p.id === item.id) || (item.name && p.name === item.name)
    );
    return isVariantOutOfStock(matched, "100ml");
  });
  const hasWholeProductOos = oosWholeProducts.length > 0;

  useEffect(() => {
    const syncPrefsFromCart = () => {
      try {
        const saved = localStorage.getItem(SHIPPING_PREF_KEY);
        if (saved && SHIPPING_RATES[saved]) {
          setShippingMode(saved);
        }
        const savedPromo = localStorage.getItem(PROMO_PREF_KEY);
        if (savedPromo && isPromoCodeExpired(savedPromo)) {
          localStorage.removeItem(PROMO_PREF_KEY);
          setAppliedPromo("");
          setErrorMsg(XMAS10_EXPIRED_MESSAGE);
        } else {
          setAppliedPromo(normalizePromoCode(savedPromo));
        }
      } catch {
        // Ignore storage read errors
      }
    };
    window.addEventListener("storage", syncPrefsFromCart);
    return () => window.removeEventListener("storage", syncPrefsFromCart);
  }, []);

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
        setErrorMsg(
          `${XMAS10_EXPIRED_MESSAGE} Your order total has been updated.`
        );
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

  useEffect(() => {
    try {
      localStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(customer));
    } catch {
      // Ignore storage write errors
    }
  }, [customer]);

  const {
    subtotal,
    shippingFee,
    baseTotal,
    promoCode,
    discountAmount,
    finalTotal,
  } = calculateOrderTotals(shippingMode, cartTotal, appliedPromo);
  const freeShippingStatus = getFreeShippingStatus(shippingMode, subtotal);

  const handleFieldChange = (field) => (e) => {
    setErrorMsg("");
    setCustomer((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handlePayWithHitPay = async (e) => {
    e.preventDefault();
    if (isCreatingPayment) return;

    const cleanEmail = customer.email.trim();
    const cleanName = customer.name.trim();
    const cleanPhone = customer.phone.trim();
    const cleanAddress = customer.address.trim();
    const cleanApartment = customer.apartment.trim();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg(
        "Please enter a valid email address for your invoice and order updates."
      );
      return;
    }

    if (!cleanName) {
      setErrorMsg("Please enter your full name.");
      return;
    }

    if (!cleanPhone || cleanPhone.replace(/\D/g, "").length < 6) {
      setErrorMsg("Please enter a valid contact phone number.");
      return;
    }

    if (!isPickup && !cleanAddress) {
      setErrorMsg("Please enter your Singapore street address.");
      return;
    }

    if (!cart || cart.length === 0) {
      setErrorMsg("Your fragrance bag is empty.");
      return;
    }

    if (hasOutOfStockItem) {
      setErrorMsg(
        hasWholeProductOos
          ? `Unavailable item in your bag: ${oosWholeProducts
              .map((item) => item.name)
              .join(", ")} is currently out of stock. Please remove it from your bag first.`
          : "Your bag contains an out-of-stock 10ml bottle. Please return to your bag to remove the 10ml item or switch to 100ml."
      );
      return;
    }

    if (
      appliedPromo === PROMO_CODE_TARGET &&
      isPromoCodeExpired(appliedPromo)
    ) {
      setAppliedPromo("");
      try {
        localStorage.removeItem(PROMO_PREF_KEY);
      } catch {
        // Ignore storage errors
      }
      setErrorMsg(
        `${XMAS10_EXPIRED_MESSAGE} Your order total has been updated.`
      );
      return;
    }

    const orderId = generateOrderId();
    const normalizedItems = cart.map((item) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const unitPrice = Number(item.price) || 0;
      const scentFamily = getItemScentFamily(item);
      return {
        id: item.id,
        name: item.name,
        variant: item.size || item.selectedSize || "100ml",
        scentFamily,
        quantity: qty,
        price: unitPrice,
        lineTotal: Number((unitPrice * qty).toFixed(2)),
      };
    });

    const pendingOrder = {
      orderId,
      invoiceNumber: orderId,
      dateStr: new Date().toISOString(),
      customerEmail: cleanEmail,
      fulfillmentMode,
      name: cleanName,
      phone: cleanPhone,
      address: isPickup ? "" : cleanAddress,
      apartment: isPickup ? "" : cleanApartment,
      items: normalizedItems,
      subtotal,
      deliveryFee: shippingFee,
      baseTotal,
      promoCode,
      discountAmount,
      finalTotal,
      total: finalTotal,
    };

    try {
      localStorage.setItem(
        `gazran_pending_order_${orderId}`,
        JSON.stringify(pendingOrder)
      );
      localStorage.setItem("gazran_last_order_v1", JSON.stringify(pendingOrder));
    } catch {
      // Ignore storage quota errors
    }

    setErrorMsg("");
    setIsCreatingPayment(true);

    try {
      const response = await fetch("/api/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pendingOrder),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data?.checkoutUrl) {
        throw new Error(
          data?.error ||
            "Unable to initialize HitPay checkout right now. Please try again."
        );
      }

      if (data.orderToken || data.paymentId) {
        try {
          const enrichedOrder = {
            ...pendingOrder,
            orderToken: data.orderToken || "",
            paymentId: data.paymentId || "",
          };
          localStorage.setItem(
            `gazran_pending_order_${orderId}`,
            JSON.stringify(enrichedOrder)
          );
          localStorage.setItem("gazran_last_order_v1", JSON.stringify(enrichedOrder));
        } catch {
          // Ignore storage quota errors
        }
      }

      window.location.assign(data.checkoutUrl);
    } catch (err) {
      setErrorMsg(
        err?.message ||
          "Unable to connect to HitPay payment gateway. Please try again."
      );
      setIsCreatingPayment(false);
    }
  };

  if (!cart || cart.length === 0) {
    return (
      <section className="gz-checkout-page">
        <div className="gz-checkout-hero">
          <div className="gz-checkout-hero-glow" aria-hidden="true" />
          <p className="gz-checkout-kicker">
            <span className="gz-cap-anchor">
              <SantaCap size="sm" />G
            </span>
            AZRAN 1998 • SINGAPORE
          </p>
          <h1 className="gz-checkout-title">
            <span className="gz-cap-anchor">
              <SantaCap size="lg" />C
            </span>
            heckout
          </h1>
        </div>
        <div className="gz-checkout-container">
          <div className="gz-checkout-empty gz-fade-up">
            <h2>
              <span className="gz-cap-anchor">
                <SantaCap size="md" />Y
              </span>
              our Fragrance Bag is Empty
            </h2>
            <p>
              <span className="gz-cap-anchor">
                <SantaCap size="sm" variant="para" />S
              </span>
              elect a signature bottle from Gazran 1998 before proceeding to
              checkout.
            </p>
            <Link
              to="/shop"
              className="gz-complete-order-btn"
              style={{ textDecoration: "none" }}
            >
              Explore Fragrances
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (hasOutOfStockItem) {
    return (
      <section className="gz-checkout-page">
        <div className="gz-checkout-hero">
          <div className="gz-checkout-hero-glow" aria-hidden="true" />
          <p className="gz-checkout-kicker">
            <span className="gz-cap-anchor">
              <SantaCap size="sm" />G
            </span>
            AZRAN 1998 • SINGAPORE
          </p>
          <h1 className="gz-checkout-title">
            <span className="gz-cap-anchor">
              <SantaCap size="lg" />A
            </span>
            ction Required in Bag
          </h1>
        </div>
        <div className="gz-checkout-container">
          <div className="gz-checkout-empty gz-fade-up">
            <h2>
              <span className="gz-cap-anchor">
                <SantaCap size="md" />
                {hasWholeProductOos ? "O" : "1"}
              </span>
              {hasWholeProductOos
                ? "ut of Stock Fragrance in Bag"
                : "0ml Bottle Currently Out of Stock"}
            </h2>
            <p>
              <span className="gz-cap-anchor">
                <SantaCap size="sm" variant="para" />
                {hasWholeProductOos ? "T" : "Y"}
              </span>
              {hasWholeProductOos
                ? `he following item${oosWholeProducts.length > 1 ? "s are" : " is"} currently out of stock: ${oosWholeProducts
                    .map((item) => item.name)
                    .join(", ")}. Please return to your bag and remove ${
                    oosWholeProducts.length > 1 ? "them" : "it"
                  } before proceeding to payment.`
                : "our bag still contains a 10ml bottle, which is currently out of stock. Please return to your bag to remove the 10ml item or switch it to 100ml before proceeding to payment."}
            </p>
            <Link
              to="/cart"
              className="gz-complete-order-btn"
              style={{ textDecoration: "none" }}
            >
              Return to Bag →
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="gz-checkout-page">
      <div className="gz-checkout-hero">
        <div className="gz-checkout-hero-glow" aria-hidden="true" />
        <p className="gz-checkout-kicker">
          <span className="gz-cap-anchor">
            <SantaCap size="sm" />G
          </span>
          AZRAN 1998 • SINGAPORE CHECKOUT
        </p>
        <h1 className="gz-checkout-title">
          <span className="gz-cap-anchor">
            <SantaCap size="lg" />C
          </span>
          omplete Your Order
        </h1>
      </div>

      <div className="gz-checkout-container">
        <div className="gz-checkout-grid">
          {/* LEFT COLUMN: Contact, Delivery/Pickup, HitPay Payment */}
          <form
            className="gz-checkout-left gz-fade-up"
            onSubmit={handlePayWithHitPay}
            noValidate
          >
            <div className="gz-checkout-sheet">
              {/* 1. Fulfillment Mode Summary (Synced from Cart) */}
              <div className="gz-form-section">
                <div className="gz-section-head-row">
                  <h2>
                    <span className="gz-cap-anchor">
                      <SantaCap size="md" />
                      {isPickup ? "B" : "S"}
                    </span>
                    {isPickup ? "outique Pickup" : "ingapore Delivery"}
                  </h2>
                  <div className="gz-fulfillment-head-right">
                    <span className="gz-section-meta-badge">
                      {isPickup
                        ? "Pickup • Free"
                        : shippingFee === 0
                        ? "Delivery • Free"
                        : `Delivery • ${formatSgd(shippingFee, 0)}`}
                    </span>
                    <Link to="/cart" className="gz-edit-bag-link">
                      Change in Cart
                    </Link>
                  </div>
                </div>

                {isPickup ? (
                  <div className="gz-pickup-box">
                    <strong>Showroom Collection (Free):</strong> {BOUTIQUE_ADDRESS}
                    <br />
                    <small>
                      Your official PDF invoice will be emailed immediately once payment
                      succeeds.
                    </small>
                  </div>
                ) : (
                 <div className="gz-pickup-box">
                    <strong>Local Islandwide Courier:</strong>{" "}
                    {shippingFee === 0
                      ? "Complimentary Singapore delivery unlocked (Orders SGD $200 & above)."
                      : "Standard SGD $10.00 Singapore courier (Free on orders SGD $200 & above)."}
                  </div>
                )}
              </div>

              {/* 2. Conditional Contact / Shipping Details */}
              <div className="gz-form-section">
                <div className="gz-section-head-row">
                  <h2>
                    <span className="gz-cap-anchor">
                      <SantaCap size="md" />
                      {isPickup ? "P" : "C"}
                    </span>
                    {isPickup
                      ? "ickup Contact Details"
                      : "ontact & Delivery Details"}
                  </h2>
                </div>

                <div className="gz-form-group">
                  <div className="gz-field-block">
                    <label htmlFor="gz-checkout-email">Email *</label>
                    <input
                      id="gz-checkout-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={customer.email}
                      onChange={handleFieldChange("email")}
                      disabled={isCreatingPayment}
                      required
                    />
                  </div>

                  <div className="gz-field-row-2">
                    <div className="gz-field-block">
                      <label htmlFor="gz-checkout-name">Name *</label>
                      <input
                        id="gz-checkout-name"
                        type="text"
                        autoComplete="name"
                        placeholder={
                          isPickup
                            ? "Full name for pickup"
                            : "Full recipient name"
                        }
                        value={customer.name}
                        onChange={handleFieldChange("name")}
                        disabled={isCreatingPayment}
                        required
                      />
                    </div>

                    <div className="gz-field-block">
                      <label htmlFor="gz-checkout-phone">Phone Number *</label>
                      <input
                        id="gz-checkout-phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+65 9123 4567"
                        value={customer.phone}
                        onChange={handleFieldChange("phone")}
                        disabled={isCreatingPayment}
                        required
                      />
                    </div>
                  </div>

                  {!isPickup && (
                    <>
                      <div className="gz-field-block">
                        <label htmlFor="gz-checkout-address">Address *</label>
                        <input
                          id="gz-checkout-address"
                          type="text"
                          autoComplete="street-address"
                          placeholder="Street address & Singapore postal code"
                          value={customer.address}
                          onChange={handleFieldChange("address")}
                          disabled={isCreatingPayment}
                          required
                        />
                      </div>

                      <div className="gz-field-block">
                        <label htmlFor="gz-checkout-apartment">
                          Apartment / Building Name
                        </label>
                        <input
                          id="gz-checkout-apartment"
                          type="text"
                          autoComplete="address-line2"
                          placeholder="Unit #, floor, or building name (optional)"
                          value={customer.apartment}
                          onChange={handleFieldChange("apartment")}
                          disabled={isCreatingPayment}
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* 3. Payment via HitPay */}
              <div className="gz-form-section gz-form-section-last">
                <div className="gz-section-head-row">
                  <h2>
                    <span className="gz-cap-anchor">
                      <SantaCap size="md" />P
                    </span>
                    ayment
                  </h2>
                  <span className="gz-section-meta-badge">Secured by HitPay</span>
                </div>

                <div className="gz-hitpay-gateway-card">
                  <div className="gz-hitpay-gateway-top">
                    <strong>HitPay Official Checkout (SGD)</strong>
                    <span className="gz-hitpay-amount-pill">
                      {formatSgd(finalTotal)}
                    </span>
                  </div>
                </div>

                {errorMsg && <p className="gz-error-text">{errorMsg}</p>}

                <button
                  type="submit"
                  className="gz-complete-order-btn"
                  disabled={isCreatingPayment}
                >
                  <span>
                    {isCreatingPayment
                      ? "Redirecting to HitPay..."
                      : `Pay ${formatSgd(finalTotal)}`}
                  </span>
                  <span className="gz-btn-arrow" aria-hidden="true">
                    →
                  </span>
                </button>
              </div>
            </div>
          </form>

          {/* RIGHT COLUMN: Sticky Order Summary */}
          <aside className="gz-checkout-right gz-reveal">
            <div className="gz-checkout-card gz-summary-sticky">
              <div className="gz-section-head-row" style={{ marginBottom: 6 }}>
                <h2>
                  <span className="gz-cap-anchor">
                    <SantaCap size="md" />O
                  </span>
                  rder Summary
                </h2>
                <Link to="/cart" className="gz-edit-bag-link">
                  Edit Bag
                </Link>
              </div>

              <div className="gz-summary-items">
                {cart.map((item) => {
                  const scentFamily = getItemScentFamily(item);
                  const sizeLabel = item.size || item.selectedSize || "100ml";
                  return (
                    <div
                      key={`${item.id}-${sizeLabel}`}
                      className="gz-summary-item-row"
                    >
                      <div>
                        <span className="gz-item-title">{item.name}</span>
                        <span className="gz-item-sub">
                          {scentFamily ? `${scentFamily} · ` : ""}
                          {sizeLabel} × {item.quantity}
                        </span>
                      </div>
                      <strong>
                        {formatSgd(Number(item.price) * Number(item.quantity))}
                      </strong>
                    </div>
                  );
                })}
              </div>

              <div className="gz-summary-breakdown">
                <div className="gz-summary-line">
                  <span>Subtotal</span>
                  <span>{formatSgd(subtotal)}</span>
                </div>
                <div className="gz-summary-line">
                  <span>{activeRate.label}</span>
                  <span className={shippingFee === 0 ? "gz-summary-free-val" : ""}>
                    {formatShippingCost(shippingFee)}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="gz-summary-line gz-summary-discount-line">
                    <span>Promo ({promoCode} — 10% OFF)</span>
                    <span>-{formatSgd(discountAmount)}</span>
                  </div>
                )}
              </div>

              {freeShippingStatus && (
                <div
                  className={`gz-summary-ship-note ${
                    freeShippingStatus.qualified ? "is-free" : ""
                  }`}
                >
                  {freeShippingStatus.qualified
                    ? "Free Singapore courier unlocked on orders SGD $200 & above."
                    : `Add ${formatSgd(
                        freeShippingStatus.remaining
                      )} more to unlock free Singapore delivery.`}
                </div>
              )}

              <div className="gz-summary-total-row">
                <span>Total (SGD)</span>
                <strong className="gz-grand-total-val">
                  {formatSgd(finalTotal)}
                </strong>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default Checkout;
