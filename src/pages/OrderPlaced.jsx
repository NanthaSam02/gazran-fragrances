import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PROMO_PREF_KEY, formatSgd, formatShippingCost } from "../utils/shipping";
import "./OrderPlaced.css";

const SHOP_WHATSAPP = "6583890798";
const BOUTIQUE_ADDRESS =
  "1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628";

function loadSavedOrder(orderId) {
  try {
    if (orderId) {
      const exactRaw = localStorage.getItem(`gazran_pending_order_${orderId}`);
      if (exactRaw) {
        const parsed = JSON.parse(exactRaw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    }
    const lastRaw = localStorage.getItem("gazran_last_order_v1");
    if (lastRaw) {
      const parsed = JSON.parse(lastRaw);
      if (
        parsed &&
        typeof parsed === "object" &&
        (!orderId || parsed.orderId === orderId)
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function buildInvoiceQueryString({ orderId, token, order }) {
  const params = new URLSearchParams();
  params.set("orderId", orderId);

  if (token) {
    params.set("token", token);
    return params.toString();
  }

  if (order) {
    params.set("mode", order.fulfillmentMode === "pickup" ? "pickup" : "delivery");
    if (order.customerEmail) params.set("email", order.customerEmail);
    if (order.name) params.set("name", order.name);
    if (order.phone) params.set("phone", order.phone);
    if (order.address) params.set("address", order.address);
    if (order.apartment) params.set("apartment", order.apartment);
    if (order.subtotal !== undefined) params.set("subtotal", String(order.subtotal));
    if (order.deliveryFee !== undefined) params.set("fee", String(order.deliveryFee));
    if (order.promoCode) params.set("promoCode", order.promoCode);
    if (order.discountAmount !== undefined) {
      params.set("discount", String(order.discountAmount));
    }
    const payable =
      order.finalTotal !== undefined ? order.finalTotal : order.total;
    if (payable !== undefined) params.set("finalTotal", String(payable));
    if (Array.isArray(order.items) && order.items.length > 0) {
      params.set(
        "items",
        JSON.stringify(
          order.items.map((it) => ({
            name: it.name,
            variant: it.variant || "100ml",
            scentFamily: it.scentFamily || "",
            quantity: it.quantity || 1,
            price: it.price || 0,
            lineTotal:
              it.lineTotal !== undefined
                ? it.lineTotal
                : Number(it.price || 0) * Number(it.quantity || 1),
          }))
        )
      );
    }
  }

  return params.toString();
}

export default function OrderPlaced({ clearCart }) {
  const [searchParams] = useSearchParams();
  const [showPromptBanner, setShowPromptBanner] = useState(true);

  const orderId =
    searchParams.get("orderId") || searchParams.get("reference") || "";
  const urlToken = searchParams.get("token") || "";
  const paymentStatus = (searchParams.get("status") || "").toLowerCase();
  const isCanceled =
    paymentStatus === "canceled" ||
    paymentStatus === "cancelled" ||
    paymentStatus === "failed";

  const order = useMemo(() => loadSavedOrder(orderId), [orderId]);

  useEffect(() => {
    if (!isCanceled) {
      if (typeof clearCart === "function") {
        clearCart();
      }
      try {
        localStorage.removeItem(PROMO_PREF_KEY);
      } catch {
        // Ignore storage errors
      }
    }
    // Clear bag and promo once upon landing on confirmed /order-placed redirect
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCanceled]);

  const resolvedOrderId = order?.orderId || orderId || "GZ-ORDER";
  const resolvedToken = urlToken || order?.orderToken || "";
  const isPickup = order?.fulfillmentMode === "pickup";
  const discountAmount = Number(order?.discountAmount) || 0;
  const finalTotal =
    order?.finalTotal !== undefined
      ? Number(order.finalTotal)
      : Number(order?.total) || 0;

  const invoicePath = useMemo(() => {
    const qs = buildInvoiceQueryString({
      orderId: resolvedOrderId,
      token: resolvedToken,
      order,
    });
    return `/api/invoice?${qs}`;
  }, [resolvedOrderId, resolvedToken, order]);

  const fullInvoiceUrl = useMemo(() => {
    const origin =
      typeof window !== "undefined" && window.location?.origin
        ? window.location.origin
        : "https://gazran-fragrances.vercel.app";
    return `${origin}${invoicePath}`;
  }, [invoicePath]);

  const whatsappUrl = useMemo(() => {
    if (!order) {
      const basicMsg = [
        `*GAZRAN 1998 — ORDER CONFIRMATION*`,
        `Invoice ID: *${resolvedOrderId}*`,
        ``,
        `Official PDF Invoice: ${fullInvoiceUrl}`,
      ].join("\n");
      return `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(basicMsg)}`;
    }

    const itemLines = (order.items || [])
      .map((it) => {
        const scent = it.scentFamily ? ` — ${it.scentFamily}` : "";
        const lineTotal =
          it.lineTotal !== undefined
            ? it.lineTotal
            : Number(it.price) * Number(it.quantity || 1);
        return `• ${it.name}${scent} (${it.variant || "100ml"}) × ${
          it.quantity || 1
        } = ${formatSgd(lineTotal)}`;
      })
      .join("\n");

    const fulfillmentLine = isPickup
      ? `Pickup — ${BOUTIQUE_ADDRESS}`
      : `Singapore Delivery — ${order.address || ""}${
          order.apartment ? `, ${order.apartment}` : ""
        }`;

    const message = [
      `*GAZRAN 1998 — ORDER CONFIRMATION*`,
      `Invoice ID: *${resolvedOrderId}*`,
      order.name ? `Name: ${order.name}` : null,
      `Email: ${order.customerEmail || "Not provided"}`,
      order.phone ? `Phone: ${order.phone}` : null,
      `Fulfillment Mode: *${fulfillmentLine}*`,
      ``,
      `*Items:*`,
      itemLines,
      ``,
      `Subtotal: ${formatSgd(order.subtotal)}`,
      `Shipping: ${formatShippingCost(order.deliveryFee)}`,
      discountAmount > 0 || order.promoCode
        ? `Promo (${order.promoCode || "GAZRAN10"} 10% OFF): -${formatSgd(
            discountAmount
          )}`
        : null,
      `*Total Paid (SGD): ${formatSgd(finalTotal)}*`,
      ``,
      `*PDF Invoice Link:*`,
      fullInvoiceUrl,
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(message)}`;
  }, [order, resolvedOrderId, isPickup, discountAmount, finalTotal, fullInvoiceUrl]);

  return (
    <div className="gz-order-placed-page">
      <div className="gz-order-placed-wrap">
        <div className="gz-order-placed-card">
          <div className="gz-op-icon" aria-hidden="true">
            {isCanceled ? "!" : "✓"}
          </div>

          <p className="gz-op-kicker">
            {isCanceled
              ? "GAZRAN 1998 • PAYMENT INCOMPLETE"
              : "GAZRAN 1998 • OFFICIAL CONFIRMATION"}
          </p>

          <h1 className="gz-op-title">
            {isCanceled ? "Payment Not Completed" : "Order Placed"}
          </h1>

          <p className="gz-op-subtitle">
            {isCanceled ? (
              <>
                Your HitPay payment for <strong>{resolvedOrderId}</strong> was
                cancelled or not completed. Your items remain available so you
                can try again whenever ready.
              </>
            ) : (
              <>
                Thank you for ordering with Gazran Fragrances. Reference{" "}
                <strong>{resolvedOrderId}</strong> is confirmed, and your official
                PDF invoice is emailed to{" "}
                <strong>{order?.customerEmail || "your email"}</strong>.
              </>
            )}
          </p>

          {!isCanceled && showPromptBanner && (
            <div
              className="gz-op-wa-prompt"
              role="region"
              aria-label="WhatsApp confirmation prompt"
            >
              <div className="gz-op-wa-prompt-copy">
                <strong>Instant Boutique Confirmation</strong>
                <span>
                  Send your order copy &amp; clickable PDF invoice to Gazran 1998
                  on WhatsApp in one tap.
                </span>
              </div>
              <div className="gz-op-wa-prompt-btns">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gz-op-wa-mini-btn"
                >
                  Open WhatsApp ↗
                </a>
                <button
                  type="button"
                  className="gz-op-wa-dismiss"
                  aria-label="Dismiss WhatsApp prompt"
                  onClick={() => setShowPromptBanner(false)}
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {order && (
            <div className="gz-op-summary-box">
              <div className="gz-op-summary-head">
                <span>Order Summary</span>
                <strong>{resolvedOrderId}</strong>
              </div>

              <div className="gz-op-meta-grid">
                <div>
                  <span className="gz-op-meta-label">Fulfillment</span>
                  <p className="gz-op-meta-val">
                    {isPickup
                      ? `Boutique Pickup — ${BOUTIQUE_ADDRESS}`
                      : `Singapore Delivery — ${order.address || ""}${
                          order.apartment ? `, ${order.apartment}` : ""
                        }`}
                  </p>
                </div>
                {order.name && (
                  <div>
                    <span className="gz-op-meta-label">Name</span>
                    <p className="gz-op-meta-val">{order.name}</p>
                  </div>
                )}
                {order.customerEmail && (
                  <div>
                    <span className="gz-op-meta-label">Email</span>
                    <p className="gz-op-meta-val">{order.customerEmail}</p>
                  </div>
                )}
                {order.phone && (
                  <div>
                    <span className="gz-op-meta-label">Phone Number</span>
                    <p className="gz-op-meta-val">{order.phone}</p>
                  </div>
                )}
              </div>

              <div className="gz-op-items">
                {(order.items || []).map((item, idx) => {
                  const lineTotal =
                    item.lineTotal !== undefined
                      ? item.lineTotal
                      : Number(item.price) * Number(item.quantity || 1);
                  return (
                    <div key={idx} className="gz-op-item-row">
                      <div>
                        <span className="gz-op-item-name">
                          {item.name} ({item.variant || "100ml"}) ×{" "}
                          {item.quantity || 1}
                        </span>
                        {item.scentFamily && (
                          <small className="gz-op-item-scent">
                            {item.scentFamily}
                          </small>
                        )}
                      </div>
                      <strong>{formatSgd(lineTotal)}</strong>
                    </div>
                  );
                })}
              </div>

              <div className="gz-op-totals">
                <div className="gz-op-total-line">
                  <span>Subtotal</span>
                  <span>{formatSgd(order.subtotal)}</span>
                </div>
                <div className="gz-op-total-line">
                  <span>
                    {isPickup ? "Boutique Pickup" : "Singapore Delivery"}
                  </span>
                  <span>{formatShippingCost(order.deliveryFee)}</span>
                </div>
                {(discountAmount > 0 || order.promoCode) && (
                  <div className="gz-op-total-line gz-op-discount-line">
                    <span>Promo ({order.promoCode || "GAZRAN10"} • 10% OFF)</span>
                    <span>-{formatSgd(discountAmount)}</span>
                  </div>
                )}
                <div className="gz-op-grand-row">
                  <span>Total Paid (SGD)</span>
                  <strong>{formatSgd(finalTotal)}</strong>
                </div>
              </div>
            </div>
          )}

          <div className="gz-op-actions">
            {isCanceled ? (
              <Link to="/checkout" className="gz-op-primary-btn">
                Return to Checkout →
              </Link>
            ) : (
              <>
                <a
                  href={invoicePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gz-op-pdf-btn"
                >
                  Download PDF Invoice ↓
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gz-op-primary-btn"
                >
                  Send Order Copy on WhatsApp ↗
                </a>
              </>
            )}

            <Link to="/shop" className="gz-op-secondary-btn">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
