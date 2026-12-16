import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { PROMO_PREF_KEY, formatShippingCost } from "../utils/shipping";
import { incrementLiveBottlesSold } from "../utils/bottlesCounter";
import "./OrderPlaced.css";

const SHOP_WHATSAPP = "6583890798";
const BOUTIQUE_ADDRESS =
  "1 Syed Alwi Road, #03-01, Song Lin Building, Singapore 207628";

function formatReceiptSgd(amount) {
  const num = Number(amount) || 0;
  return `S$${num.toFixed(2)}`;
}

function extractShortOrderId(rawId) {
  const cleaned = String(rawId || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "");
  const stripped = cleaned.replace(/^(INV-|RCP-)?(GZ-)?/i, "");
  return stripped || cleaned || "000000";
}

function formatSgtReceiptDate(rawDate) {
  const parsed = rawDate ? new Date(rawDate) : new Date();
  if (!Number.isNaN(parsed.getTime()) && typeof rawDate !== "string") {
    const formatted = new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Singapore",
    })
      .format(parsed)
      .replace(/\b(AM|PM)\b/g, (m) => m.toLowerCase());
    return `${formatted} SGT`;
  }

  if (typeof rawDate === "string" && rawDate.trim()) {
    const str = rawDate.trim();
    if (/SGT$/i.test(str)) return str;
    const d = new Date(str);
    if (!Number.isNaN(d.getTime())) {
      const formatted = new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Singapore",
      })
        .format(d)
        .replace(/\b(AM|PM)\b/g, (m) => m.toLowerCase());
      return `${formatted} SGT`;
    }
    return `${str} SGT`;
  }

  const nowFormatted = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Singapore",
  })
    .format(new Date())
    .replace(/\b(AM|PM)\b/g, (m) => m.toLowerCase());
  return `${nowFormatted} SGT`;
}

function resolvePaymentMethod(rawMethod) {
  const val = String(rawMethod || "").trim();
  if (!val) return "PayNow / Card via HitPay";
  const lower = val.toLowerCase();
  if (lower.includes("paynow")) return "PayNow via HitPay";
  if (lower.includes("apple")) return "Apple Pay via HitPay";
  if (lower.includes("google")) return "Google Pay via HitPay";
  if (lower.includes("grab")) return "GrabPay via HitPay";
  if (lower.includes("card")) return "Card via HitPay";
  return lower.includes("hitpay") ? val : `${val} via HitPay`;
}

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

function buildInvoiceQueryString({ orderId, token, order, paymentMethod, paymentId }) {
  const params = new URLSearchParams();
  params.set("orderId", orderId);

  if (token) {
    params.set("token", token);
    if (paymentId) params.set("paymentId", paymentId);
    if (paymentMethod) params.set("paymentMethod", paymentMethod);
    return params.toString();
  }

  if (order) {
    params.set("mode", order.fulfillmentMode === "pickup" ? "pickup" : "delivery");
    if (order.customerEmail) params.set("email", order.customerEmail);
    if (order.name) params.set("name", order.name);
    if (order.phone) params.set("phone", order.phone);
    if (order.address) params.set("address", order.address);
    if (order.apartment) params.set("apartment", order.apartment);
    if (order.dateStr) params.set("date", order.dateStr);
    if (paymentId || order.paymentId) {
      params.set("paymentId", paymentId || order.paymentId);
    }
    if (paymentMethod || order.paymentMethod) {
      params.set("paymentMethod", paymentMethod || order.paymentMethod);
    }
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
  const hitpayReference = searchParams.get("reference") || "";
  const hitpayMethodParam =
    searchParams.get("payment_type") || searchParams.get("payment_method") || "";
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

  const resolvedOrderId = order?.orderId || orderId || "GZ-000000";
  const shortId = extractShortOrderId(resolvedOrderId);
  const receiptNo = `RCP-GZ-${shortId}`;
  const orderNumber = `GZ-${shortId}`;
  const resolvedToken = urlToken || order?.orderToken || "";

  useEffect(() => {
    if (isCanceled) return;
    const hasConfirmedItems =
      Array.isArray(order?.items) && order.items.length > 0;
    if (!hasConfirmedItems && !resolvedToken) return;

    const totalBottles = hasConfirmedItems
      ? order.items.reduce(
          (sum, it) => sum + Math.max(1, Math.floor(Number(it.quantity) || 1)),
          0
        )
      : 1;

    void incrementLiveBottlesSold(totalBottles, orderNumber, resolvedToken);
  }, [isCanceled, order, orderNumber, resolvedToken]);
  const paymentRef = hitpayReference || order?.paymentId || orderNumber;
  const paymentMethodLabel = resolvePaymentMethod(
    hitpayMethodParam || order?.paymentMethod
  );
  const paymentDateLabel = formatSgtReceiptDate(order?.dateStr);

  const isPickup = order?.fulfillmentMode === "pickup";
  const discountAmount = Number(order?.discountAmount) || 0;
  const baseTotal =
    order?.baseTotal !== undefined
      ? Number(order.baseTotal)
      : (Number(order?.subtotal) || 0) + (Number(order?.deliveryFee) || 0);
  const discountPercent =
    discountAmount > 0 && baseTotal > 0
      ? Math.round((discountAmount / baseTotal) * 100) || 10
      : 10;
  const finalTotal =
    order?.finalTotal !== undefined
      ? Number(order.finalTotal)
      : Number(order?.total) || 0;

  const invoicePath = useMemo(() => {
    const qs = buildInvoiceQueryString({
      orderId: resolvedOrderId,
      token: resolvedToken,
      order,
      paymentId: hitpayReference || order?.paymentId || "",
      paymentMethod: hitpayMethodParam || order?.paymentMethod || "",
    });
    return `/api/invoice?${qs}`;
  }, [resolvedOrderId, resolvedToken, order, hitpayReference, hitpayMethodParam]);

  const fullInvoiceUrl = useMemo(() => {
    const origin =
      typeof window !== "undefined" && window.location?.origin
        ? window.location.origin
        : "https://gazranfragrances.com";
    return `${origin}${invoicePath}`;
  }, [invoicePath]);

  const whatsappUrl = useMemo(() => {
    if (!order) {
      const basicMsg = [
        `*GAZRAN 1998 — PURCHASE RECEIPT*`,
        `Order No: *${orderNumber}*`,
        `Receipt No: *${receiptNo}*`,
        ``,
        `PDF Purchase Receipt: ${fullInvoiceUrl}`,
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
        } = ${formatReceiptSgd(lineTotal)}`;
      })
      .join("\n");

    const fulfillmentLine = isPickup
      ? `Showroom Collection (Free) — ${BOUTIQUE_ADDRESS}`
      : `Singapore Delivery — ${order.address || ""}${
          order.apartment ? `, ${order.apartment}` : ""
        }`;

    const message = [
      `*GAZRAN 1998 — PURCHASE RECEIPT*`,
      `Receipt No: *${receiptNo}*`,
      `Order No: *${orderNumber}*`,
      order.name ? `Name: ${order.name}` : null,
      `Email: ${order.customerEmail || "Not provided"}`,
      order.phone ? `Phone: ${order.phone}` : null,
      `Fulfillment: *${fulfillmentLine}*`,
      ``,
      `*Items:*`,
      itemLines,
      ``,
      `Subtotal: ${formatReceiptSgd(order.subtotal)}`,
      discountAmount > 0 || order.promoCode
        ? `Discount · ${
            order.promoCode || "GAZRAN10"
          } (${discountPercent}%): -${formatReceiptSgd(discountAmount)}`
        : null,
      `${isPickup ? "Showroom collection" : "Singapore delivery"}: ${
        Number(order.deliveryFee) === 0
          ? "Free"
          : formatShippingCost(order.deliveryFee)
      }`,
      `*Total Paid (SGD): ${formatReceiptSgd(finalTotal)}*`,
      ``,
      `*PDF Purchase Receipt Link:*`,
      fullInvoiceUrl,
    ]
      .filter(Boolean)
      .join("\n");

    return `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(message)}`;
  }, [
    order,
    orderNumber,
    receiptNo,
    isPickup,
    discountAmount,
    discountPercent,
    finalTotal,
    fullInvoiceUrl,
  ]);

  return (
    <div className="gz-receipt-page">
      <div className="gz-receipt-wrap">
        <article className="gz-receipt-sheet">
          {/* 1. Top Centered Brand Header */}
          <header className="gz-receipt-brand">
            <span className="gz-receipt-brand-name">GAZRAN</span>
            <span className="gz-receipt-brand-year">1998</span>
          </header>

          {isCanceled ? (
            <div className="gz-receipt-canceled">
              <div className="gz-receipt-head-row">
                <span className="gz-receipt-section-label">PAYMENT INCOMPLETE</span>
                <span className="gz-receipt-status-badge is-canceled">! NOT PAID</span>
              </div>
              <h1 className="gz-receipt-thankyou">Payment was not completed.</h1>
              <p className="gz-receipt-subcopy">
                Your HitPay payment for <strong>{orderNumber}</strong> was cancelled
                or incomplete. Your bag remains available so you can retry checkout
                whenever ready.
              </p>

              <div className="gz-receipt-actions">
                <Link to="/checkout" className="gz-rcp-btn gz-rcp-btn-dark">
                  Return to Checkout →
                </Link>
                <Link to="/shop" className="gz-rcp-btn gz-rcp-btn-outline">
                  Continue Shopping
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* 2. Section Title Row & Status Pill */}
              <div className="gz-receipt-intro">
                <div className="gz-receipt-head-row">
                  <span className="gz-receipt-section-label">PURCHASE RECEIPT</span>
                  <span className="gz-receipt-status-badge">✓ PAID</span>
                </div>

                <h1 className="gz-receipt-thankyou">Thank you for your order.</h1>
                <p className="gz-receipt-subcopy">
                  Your payment has been received successfully.
                </p>
              </div>

              {/* 3. Order & Payment Metadata Grid (2 Columns) */}
              <div className="gz-receipt-meta-section">
                <div className="gz-receipt-meta-grid">
                  <div className="gz-receipt-meta-cell">
                    <span className="gz-rcp-label">RECEIPT NO.</span>
                    <strong className="gz-rcp-val">{receiptNo}</strong>
                  </div>
                  <div className="gz-receipt-meta-cell">
                    <span className="gz-rcp-label">PAYMENT DATE</span>
                    <strong className="gz-rcp-val">{paymentDateLabel}</strong>
                  </div>
                  <div className="gz-receipt-meta-cell">
                    <span className="gz-rcp-label">ORDER NO.</span>
                    <strong className="gz-rcp-val">{orderNumber}</strong>
                  </div>
                  <div className="gz-receipt-meta-cell">
                    <span className="gz-rcp-label">PAYMENT METHOD</span>
                    <strong className="gz-rcp-val">{paymentMethodLabel}</strong>
                  </div>
                </div>
                <p className="gz-receipt-payref">
                  Payment reference: <span>{paymentRef}</span>
                </p>
              </div>

              {/* 4. Customer & Line Items Breakdown */}
              {order && (
                <>
                  <div className="gz-receipt-customer">
                    <span className="gz-rcp-label">CUSTOMER</span>
                    {order.name && (
                      <p className="gz-receipt-cust-name">{order.name}</p>
                    )}
                    <p className="gz-receipt-cust-contact">
                      {[order.customerEmail, order.phone]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  </div>

                  <div className="gz-receipt-table-wrap">
                    <table className="gz-receipt-table">
                      <thead>
                        <tr>
                          <th>ITEM</th>
                          <th className="is-center">QTY</th>
                          <th className="is-right">UNIT PRICE</th>
                          <th className="is-right">AMOUNT</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(order.items || []).map((item, idx) => {
                          const qty = Number(item.quantity) || 1;
                          const unitPrice =
                            item.price !== undefined
                              ? Number(item.price) || 0
                              : (Number(item.lineTotal) || 0) / qty;
                          const lineTotal =
                            item.lineTotal !== undefined
                              ? Number(item.lineTotal)
                              : unitPrice * qty;
                          const sizeFormatted = String(item.variant || "100ml")
                            .replace(/ml/i, " ml")
                            .replace(/\s+/g, " ")
                            .trim();
                          const subtitle = [
                            "Extrait de Parfum",
                            item.scentFamily || "",
                            sizeFormatted,
                          ]
                            .filter(Boolean)
                            .join(" · ");

                          return (
                            <tr key={idx}>
                              <td>
                                <strong className="gz-rcp-item-name">
                                  {item.name}
                                </strong>
                                <span className="gz-rcp-item-sub">
                                  {subtitle}
                                </span>
                              </td>
                              <td className="is-center">{qty}</td>
                              <td className="is-right">
                                {formatReceiptSgd(unitPrice)}
                              </td>
                              <td className="is-right is-bold">
                                {formatReceiptSgd(lineTotal)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="gz-receipt-totals">
                    <div className="gz-rcp-sum-row">
                      <span>Subtotal</span>
                      <span>{formatReceiptSgd(order.subtotal)}</span>
                    </div>

                    {(discountAmount > 0 || order.promoCode) && (
                      <div className="gz-rcp-sum-row is-discount">
                        <span>
                          Discount · {order.promoCode || "GAZRAN10"} (
                          {discountPercent}%)
                        </span>
                        <span>-{formatReceiptSgd(discountAmount)}</span>
                      </div>
                    )}

                    <div className="gz-rcp-sum-row">
                      <span>
                        {isPickup ? "Showroom collection" : "Singapore delivery"}
                      </span>
                      <span
                        className={
                          Number(order.deliveryFee) === 0 ? "is-free" : ""
                        }
                      >
                        {Number(order.deliveryFee) === 0
                          ? "Free"
                          : formatReceiptSgd(order.deliveryFee)}
                      </span>
                    </div>

                    <div className="gz-rcp-total-box">
                      <span className="gz-rcp-total-label">TOTAL PAID</span>
                      <strong className="gz-rcp-total-val">
                        {formatReceiptSgd(finalTotal)}
                      </strong>
                    </div>
                    <p className="gz-rcp-currency-note">All amounts in SGD.</p>
                  </div>

                  {/* 5. Highlighted Fulfillment Box */}
                  <div className="gz-receipt-fulfillment-box">
                    <div className="gz-rcp-pin-icon" aria-hidden="true">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                        <circle cx="12" cy="10" r="3" />
                      </svg>
                    </div>
                    <div>
                      <span className="gz-rcp-fulfill-title">
                        {isPickup ? "SHOWROOM COLLECTION" : "SINGAPORE DELIVERY"}
                      </span>
                      <p className="gz-rcp-fulfill-addr">
                        {isPickup
                          ? BOUTIQUE_ADDRESS
                          : `${order.address || ""}${
                              order.apartment ? `, ${order.apartment}` : ""
                            }`}
                      </p>
                      <p className="gz-rcp-fulfill-note">
                        {isPickup
                          ? "We will notify you by email and phone once your order is ready for collection."
                          : "Our Singapore courier team will notify you by email and phone once dispatched."}
                      </p>
                    </div>
                  </div>
                </>
              )}

              {/* Quick WhatsApp One-Tap Confirmation Prompt */}
              {showPromptBanner && (
                <div
                  className="gz-receipt-wa-prompt"
                  role="region"
                  aria-label="WhatsApp confirmation prompt"
                >
                  <div className="gz-rcp-wa-copy">
                    <strong>Send Receipt Copy to Boutique Concierge</strong>
                    <span>
                      Share this confirmation &amp; clickable PDF receipt on
                      WhatsApp in one tap.
                    </span>
                  </div>
                  <div className="gz-rcp-wa-btns">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="gz-rcp-wa-mini"
                    >
                      Open WhatsApp ↗
                    </a>
                    <button
                      type="button"
                      className="gz-rcp-wa-close"
                      aria-label="Dismiss WhatsApp prompt"
                      onClick={() => setShowPromptBanner(false)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}

              {/* Receipt Actions */}
              <div className="gz-receipt-actions">
                <a
                  href={invoicePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gz-rcp-btn gz-rcp-btn-dark"
                >
                  Download PDF Receipt ↓
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gz-rcp-btn gz-rcp-btn-olive"
                >
                  Send Order Copy on WhatsApp ↗
                </a>

                <Link to="/shop" className="gz-rcp-btn gz-rcp-btn-outline">
                  Continue Shopping
                </Link>
              </div>

              {/* 6. Legal Footer */}
              <footer className="gz-receipt-footer">
                <p className="gz-rcp-footer-thanks">
                  Thank you for choosing Gazran.
                </p>
                <p className="gz-rcp-footer-legal">
                  Gazran Global Pte Ltd • UEN: 202607390D
                </p>
                <p className="gz-rcp-footer-site">www.gazranfragrances.com</p>
              </footer>
            </>
          )}
        </article>
      </div>
    </div>
  );
}
