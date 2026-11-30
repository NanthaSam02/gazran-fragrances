import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Checkout.css";



// Flip to false before launch to charge full order total and hide test product
export const TEST_MODE = true;
const TEST_PAYABLE_INR = 1;

const SHOP_UPI_ID = "nanthakumaran081-2@okhdfcbank";
const SHOP_PAYEE_NAME = "Nantha Kumaran";
const SHOP_WHATSAPP = "9626757495"; // Shop owner WhatsApp number (country code without +)
const BOUTIQUE_ADDRESS =
  "1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628";

const SHIPPING_RATES = {
  singapore: { label: "Singapore Delivery", fee: 5 },
  overseas: { label: "Overseas Delivery", fee: 10 },
  pickup: { label: "Boutique Pickup", fee: 0 },
};

export default function Checkout({ cart = [], cartTotal = 0 }) {
  const [shippingMode, setShippingMode] = useState("singapore");
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    email: "",
    country: "",
    address: "",
    postalCode: "",
    notes: "",
  });

  const [paymentTab, setPaymentTab] = useState("qr"); // "qr" | "upi"
  const [qrRevealed, setQrRevealed] = useState(false);
  const [qrPreviewOpen, setQrPreviewOpen] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [proofFile, setProofFile] = useState(null);
  const [invoiceData, setInvoiceData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const invoiceRef = useRef(null);

  useEffect(() => {
    return () => {
      if (proofFile?.previewUrl) {
        URL.revokeObjectURL(proofFile.previewUrl);
      }
    };
  }, [proofFile]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(cartTotal) || 0;
  const shippingFee = cart.length > 0 ? SHIPPING_RATES[shippingMode].fee : 0;
  const grandTotal = subtotal + shippingFee;
  const payableAmount = TEST_MODE ? TEST_PAYABLE_INR : grandTotal;
  const payableDisplay = TEST_MODE
    ? `₹${payableAmount.toFixed(2)}`
    : `$${payableAmount.toFixed(2)}`;

  const upiDeepLink = `upi://pay?pa=${encodeURIComponent(
    SHOP_UPI_ID
  )}&pn=${encodeURIComponent(SHOP_PAYEE_NAME)}&am=${payableAmount.toFixed(
    2
  )}&cu=INR&tn=${encodeURIComponent("Gazran Fragrances Order")}`;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCustomer((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg("");
  };

  const handleShippingSelect = (mode) => {
    setShippingMode(mode);
    setErrorMsg("");
  };

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(SHOP_UPI_ID);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleProofChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (proofFile?.previewUrl) {
      URL.revokeObjectURL(proofFile.previewUrl);
    }

    const isImage = file.type.startsWith("image/");
    const nextProof = {
      name: file.name,
      size: file.size,
      previewUrl: isImage ? URL.createObjectURL(file) : "",
    };
    setProofFile(nextProof);

    setInvoiceData((prev) =>
      prev ? { ...prev, proofFileName: file.name } : prev
    );
  };

  const validateForm = () => {
    if (!customer.name.trim() || !customer.phone.trim()) {
      setErrorMsg("Please enter your Full Name and Phone / WhatsApp number.");
      return false;
    }
    if (shippingMode === "overseas" && !customer.country.trim()) {
      setErrorMsg("Please enter your Destination Country for Overseas Delivery.");
      return false;
    }
    if (shippingMode !== "pickup" && !customer.address.trim()) {
      setErrorMsg("Please enter your Delivery Address.");
      return false;
    }
    if (shippingMode !== "pickup" && !customer.postalCode.trim()) {
      setErrorMsg("Please enter your Postal / ZIP Code.");
      return false;
    }
    setErrorMsg("");
    return true;
  };

  const buildOrderPayload = (proofName = proofFile?.name || "") => {
    const invoiceNo = `INV-GZ-${Date.now().toString().slice(-6)}`;
    const dateStr = new Date().toLocaleString();
    return {
      invoiceNo,
      dateStr,
      shippingMode,
      shippingLabel: SHIPPING_RATES[shippingMode].label,
      shippingFee,
      customer: { ...customer },
      items: cart.map((item) => ({
        name: item.name,
        size: item.selectedSize || "100ml",
        qty: item.quantity,
        price: Number(item.price),
        lineTotal: Number(item.price) * item.quantity,
      })),
      subtotal,
      total: grandTotal,
      paidAmount: payableAmount,
      paidDisplay: payableDisplay,
      isTestMode: TEST_MODE,
      paymentStatus: TEST_MODE
        ? "Paid via GPay / UPI (₹1.00 Test Mode)"
        : "Paid via GPay / UPI (Confirmed)",
      proofFileName: proofName,
    };
  };

  const handlePaymentConfirmToggle = (e) => {
    const checked = e.target.checked;
    if (!checked) {
      if (invoiceData) {
        // Keep generated invoice locked once confirmed
        return;
      }
      setPaymentConfirmed(false);
      return;
    }

    if (cart.length === 0) {
      setErrorMsg("Your cart is empty.");
      return;
    }
    if (!validateForm()) return;

    const inv = invoiceData || buildOrderPayload();
    setInvoiceData(inv);
    setPaymentConfirmed(true);
    setErrorMsg("");
  };

  const buildWhatsAppText = (inv) => {
    const itemLines = inv.items
      .map(
        (it) =>
          `• ${it.name} (${it.size}) x ${it.qty} = $${it.lineTotal.toFixed(2)}`
      )
      .join("\n");

    const fulfillmentText =
      inv.shippingMode === "pickup"
        ? `Boutique Pickup — ${BOUTIQUE_ADDRESS}`
        : `${inv.shippingLabel} ($${inv.shippingFee.toFixed(2)}) — ${
            inv.customer.address
          }, ${inv.customer.postalCode}${
            inv.customer.country ? `, ${inv.customer.country}` : ""
          }`;

    return [
      `*GAZRAN 1998 — ORDER & OFFICIAL INVOICE*`,
      `Invoice No: *${inv.invoiceNo}*`,
      `Date: ${inv.dateStr}`,
      `Payment Status: *${inv.paymentStatus}*`,
      inv.proofFileName ? `Attached Proof: ${inv.proofFileName}` : null,
      ``,
      `*Customer Details:*`,
      `Name: ${inv.customer.name}`,
      `Phone: ${inv.customer.phone}`,
      inv.customer.email ? `Email: ${inv.customer.email}` : null,
      `Fulfillment: *${fulfillmentText}*`,
      ``,
      `*Items:*`,
      itemLines,
      ``,
      `Subtotal: $${inv.subtotal.toFixed(2)}`,
      `Shipping (${inv.shippingLabel}): $${inv.shippingFee.toFixed(2)}`,
      `Order Total: $${inv.total.toFixed(2)}`,
      `*Amount Paid via GPay / UPI: ${inv.paidDisplay}*`,
      inv.customer.notes ? `Notes: ${inv.customer.notes}` : null,
    ]
      .filter(Boolean)
      .join("\n");
  };

  const handleOpenWhatsApp = () => {
    if (cart.length === 0 && !invoiceData) {
      setErrorMsg("Your cart is empty.");
      return;
    }
    if (!paymentConfirmed || !invoiceData) {
      setErrorMsg(
        'Please tick "I have completed the payment via GPay / UPI" to confirm payment and lock your Official Invoice.'
      );
      return;
    }

    const waUrl = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(
      buildWhatsAppText(invoiceData)
    )}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <div className="gz-checkout-page">
      <section className="gz-checkout-hero gz-fade-up">
        <div className="gz-checkout-hero-glow" />
        <p className="gz-checkout-kicker">Gazran 1998 • Checkout & Payment</p>
        <h1 className="gz-checkout-title">COMPLETE YOUR ORDER</h1>
        <p className="gz-checkout-subtitle">
          Select delivery or boutique pickup, pay via GPay QR or UPI ID, confirm
          your payment to lock your Official Invoice, and send your order on
          WhatsApp.
        </p>
      </section>

      <section className="gz-checkout-container">
        {cart.length === 0 && !invoiceData ? (
          <div className="gz-checkout-empty gz-fade-up">
            <h2>Your bag is currently empty</h2>
            <p>
              Add fragrances from our collection before proceeding to checkout.
            </p>
            <Link to="/shop" className="gz-btn-gold">
              Browse Fragrances
            </Link>
          </div>
        ) : (
          <div className="gz-checkout-grid">
            {/* Left Column */}
            <div className="gz-checkout-left">
              {/* 01. Shipping / Pickup */}
              <div className="gz-checkout-card gz-fade-up">
                <div className="gz-step-head">
                  <span className="gz-step-num">01</span>
                  <h2>Delivery or Boutique Pickup</h2>
                </div>

                <div className="gz-shipping-grid">
                  <button
                    type="button"
                    disabled={paymentConfirmed}
                    className={`gz-shipping-card ${
                      shippingMode === "singapore" ? "active" : ""
                    }`}
                    onClick={() => handleShippingSelect("singapore")}
                  >
                    <span className="gz-shipping-name">Singapore Delivery</span>
                    <strong className="gz-shipping-price">+$5.00</strong>
                  </button>

                  <button
                    type="button"
                    disabled={paymentConfirmed}
                    className={`gz-shipping-card ${
                      shippingMode === "overseas" ? "active" : ""
                    }`}
                    onClick={() => handleShippingSelect("overseas")}
                  >
                    <span className="gz-shipping-name">Overseas Delivery</span>
                    <strong className="gz-shipping-price">+$10.00</strong>
                  </button>

                  <button
                    type="button"
                    disabled={paymentConfirmed}
                    className={`gz-shipping-card ${
                      shippingMode === "pickup" ? "active" : ""
                    }`}
                    onClick={() => handleShippingSelect("pickup")}
                  >
                    <span className="gz-shipping-name">Boutique Pickup</span>
                    <strong className="gz-shipping-price">Free ($0.00)</strong>
                  </button>
                </div>

                {shippingMode === "pickup" ? (
                  <div className="gz-pickup-box gz-reveal">
                    <strong>Boutique Pickup Location:</strong>
                    <p>{BOUTIQUE_ADDRESS}</p>
                  </div>
                ) : (
                  <div className="gz-form-group gz-reveal">
                    {shippingMode === "overseas" && (
                      <>
                        <label htmlFor="gz-country">
                          Destination Country *
                        </label>
                        <input
                          id="gz-country"
                          type="text"
                          name="country"
                          disabled={paymentConfirmed}
                          value={customer.country}
                          onChange={handleChange}
                          placeholder="e.g. Malaysia, India, UAE, UK"
                        />
                      </>
                    )}

                    <label htmlFor="gz-address">Delivery Address *</label>
                    <input
                      id="gz-address"
                      type="text"
                      name="address"
                      disabled={paymentConfirmed}
                      value={customer.address}
                      onChange={handleChange}
                      placeholder="Street / Unit / Building"
                    />

                    <label htmlFor="gz-postal">Postal / ZIP Code *</label>
                    <input
                      id="gz-postal"
                      type="text"
                      name="postalCode"
                      disabled={paymentConfirmed}
                      value={customer.postalCode}
                      onChange={handleChange}
                      placeholder="e.g. 207628"
                    />
                  </div>
                )}
              </div>

              {/* 02. Customer Details */}
              <div className="gz-checkout-card gz-fade-up">
                <div className="gz-step-head">
                  <span className="gz-step-num">02</span>
                  <h2>Customer Details</h2>
                </div>

                <div className="gz-form-group">
                  <label htmlFor="gz-name">Full Name *</label>
                  <input
                    id="gz-name"
                    type="text"
                    name="name"
                    disabled={paymentConfirmed}
                    value={customer.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                  />

                  <label htmlFor="gz-phone">Phone / WhatsApp Number *</label>
                  <input
                    id="gz-phone"
                    type="tel"
                    name="phone"
                    disabled={paymentConfirmed}
                    value={customer.phone}
                    onChange={handleChange}
                    placeholder="+65 / +91 ..."
                  />

                  <label htmlFor="gz-email">
                    Email Address (for Invoice copy)
                  </label>
                  <input
                    id="gz-email"
                    type="email"
                    name="email"
                    disabled={paymentConfirmed}
                    value={customer.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                  />

                  <label htmlFor="gz-notes">Special Note (Optional)</label>
                  <input
                    id="gz-notes"
                    type="text"
                    name="notes"
                    disabled={paymentConfirmed}
                    value={customer.notes}
                    onChange={handleChange}
                    placeholder="Gift wrap or delivery note"
                  />
                </div>
              </div>

              {/* 03. 2-Option Payment: Scan QR Code / UPI ID */}
              <div className="gz-checkout-card gz-qr-section gz-fade-up">
                <div className="gz-step-head">
                  <span className="gz-step-num">03</span>
                  <h2>GPay / UPI Payment & Invoice Confirmation</h2>
                </div>

                {TEST_MODE && (
                  <div className="gz-test-mode-banner">
                    <span>TEST MODE ACTIVE</span>
                    <strong>Payable UPI / QR amount set to ₹1.00 INR</strong>
                  </div>
                )}

                <div
                  className="gz-pay-tabs"
                  role="tablist"
                  aria-label="Payment Methods"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={paymentTab === "qr"}
                    className={`gz-pay-tab ${
                      paymentTab === "qr" ? "active" : ""
                    }`}
                    onClick={() => setPaymentTab("qr")}
                  >
                    Scan QR Code
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={paymentTab === "upi"}
                    className={`gz-pay-tab ${
                      paymentTab === "upi" ? "active" : ""
                    }`}
                    onClick={() => setPaymentTab("upi")}
                  >
                    UPI ID
                  </button>
                </div>

                {paymentTab === "qr" ? (
                  <div className="gz-reveal">
                    <p className="gz-qr-hint">
                      Tap <strong>Open Scan</strong> to reveal the GPay QR code
                      and pay <strong>{payableDisplay}</strong>.
                    </p>

                    <div
                      className={`gz-qr-stage ${
                        qrRevealed ? "is-open" : "is-locked"
                      }`}
                    >
                    <div className={`gz-qr-stage ${qrRevealed ? "is-open" : "is-locked"}`}>
  <div className="gz-qr-box">
    <img
      src="/images/gpay-qr.jpeg"
      alt="GPay Payment Scanner"
      className={`gz-qr-img ${qrRevealed ? "clear" : "blurred"}`}
    />
    {qrRevealed && <div className="gz-scan-beam" aria-hidden="true" />}

    {!qrRevealed && (
      <div className="gz-qr-overlay">
        <button
          type="button"
          className="gz-open-scan-btn"
          onClick={() => setQrRevealed(true)}
        >
          <span className="gz-scan-dot" />
          Open Scan
        </button>
      </div>
    )}
  </div>

  {qrRevealed && (
    <div className="gz-qr-preview-bar">
      <button
        type="button"
        className="gz-qr-center-preview-btn"
        onClick={() => setQrPreviewOpen(true)}
      >
        ↗ PREVIEW
      </button>
    </div>
  )}

  <div className="gz-qr-status-row">
    <span>
      {qrRevealed
        ? "Scanner Active — Scan & Pay Payable Amount"
        : "Scanner Locked for Security"}
    </span>
    <strong>{payableDisplay}</strong>
  </div>
</div>

                     <div className="gz-qr-status-row">
  <span>
    {qrRevealed
      ? "Scanner Active — Scan & Pay Payable Amount"
      : "Scanner Locked for Security"}
  </span>
  <strong>{payableDisplay}</strong>
    <div className="gz-qr-status-right">
  {qrRevealed && (
  <>
    <div className="gz-scan-beam" aria-hidden="true" />
    <button
      type="button"
      className="gz-qr-center-preview-btn"
      onClick={() => setQrPreviewOpen(true)}
    >
      ↗ PREVIEW
    </button>
  </>
)}
      <strong>{payableDisplay}</strong>
    </div>
  </div>
                    </div>
                  </div>
                ) : (
                  <div className="gz-upi-panel gz-reveal">
                    <p className="gz-qr-hint">
                      Copy our <strong>UPI ID</strong> below or open your UPI
                      app directly with <strong>{payableDisplay}</strong>{" "}
                      pre-filled.
                    </p>

                    <div className="gz-upi-copy-row">
                      <div>
                        <span className="gz-upi-label">Shop UPI ID</span>
                        <strong className="gz-upi-value">{SHOP_UPI_ID}</strong>
                      </div>
                      <button
                        type="button"
                        className="gz-copy-pill-btn"
                        onClick={handleCopyUpi}
                      >
                        {copiedUpi ? "Copied ✓" : "Copy UPI ID"}
                      </button>
                    </div>

                    <a href={upiDeepLink} className="gz-upi-app-btn">
                      Open UPI App ({payableDisplay}) ↗
                    </a>
                  </div>
                )}

                {/* Optional Proof Upload + Mandatory Confirmation Checkbox */}
                <div className="gz-proof-confirm-box">
                  <div className="gz-proof-upload-wrap">
                    <label htmlFor="gz-proof-file" className="gz-proof-label">
                      Payment Proof Screenshot / File (Optional)
                    </label>
                    <input
                      id="gz-proof-file"
                      type="file"
                      accept="image/*,.pdf"
                      onChange={handleProofChange}
                      className="gz-proof-input"
                    />
                    {proofFile && (
                      <div className="gz-proof-attached">
                        {proofFile.previewUrl && (
                          <img
                            src={proofFile.previewUrl}
                            alt="Uploaded payment proof"
                            className="gz-proof-thumb"
                          />
                        )}
                        <span>Attached: {proofFile.name}</span>
                      </div>
                    )}
                  </div>

                  <label
                    className={`gz-confirm-check-row ${
                      paymentConfirmed ? "is-locked" : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={paymentConfirmed}
                      disabled={paymentConfirmed}
                      onChange={handlePaymentConfirmToggle}
                    />
                    <span>
                      I have completed the payment via GPay / UPI
                      {paymentConfirmed && " (Confirmed • Invoice Locked)"}
                    </span>
                  </label>
                </div>

                {errorMsg && <p className="gz-error-text">{errorMsg}</p>}

                <button
                  type="button"
                  className="gz-wa-pay-btn"
                  onClick={handleOpenWhatsApp}
                >
                  <span>Open WhatsApp to Send Order & Invoice</span>
                  <span className="gz-btn-arrow">→</span>
                </button>
              </div>
            </div>

            {/* Right Column: Order Summary + Persistent Official Invoice */}
            <aside className="gz-checkout-right">
              <div className="gz-checkout-card gz-summary-sticky gz-fade-up">
                <h2>Order Summary ({totalItems})</h2>

                <div className="gz-summary-items">
                  {cart.map((item) => (
                    <div
                      key={`${item.id}-${item.selectedSize}`}
                      className="gz-summary-item-row"
                    >
                      <div>
                        <span className="gz-item-title">{item.name}</span>
                        <small className="gz-item-sub">
                          {item.selectedSize || "100ml"} × {item.quantity}
                        </small>
                      </div>
                      <strong>
                        ${(Number(item.price) * item.quantity).toFixed(2)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="gz-summary-breakdown">
                  <div className="gz-summary-line">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="gz-summary-line">
                    <span>{SHIPPING_RATES[shippingMode].label}</span>
                    <span>${shippingFee.toFixed(2)}</span>
                  </div>
                  {TEST_MODE && (
                    <div className="gz-summary-line gz-test-payable-line">
                      <span>Test Mode UPI / QR Payable</span>
                      <strong>{payableDisplay}</strong>
                    </div>
                  )}
                </div>

                <div className="gz-summary-total-row">
                  <span>Grand Total</span>
                  <strong className="gz-grand-total-val">
                    ${grandTotal.toFixed(2)}
                  </strong>
                </div>
              </div>

              {paymentConfirmed && invoiceData && (
                <div className="gz-invoice-card gz-reveal" ref={invoiceRef}>
                  <div className="gz-invoice-header">
                    <div>
                      <p className="gz-invoice-kicker">OFFICIAL INVOICE</p>
                      <h3>{invoiceData.invoiceNo}</h3>
                      <small>{invoiceData.dateStr}</small>
                    </div>
                    <span className="gz-invoice-badge">
                      {invoiceData.paymentStatus}
                    </span>
                  </div>

                  <div className="gz-invoice-meta">
                    <p>
                      <strong>Billed To:</strong> {invoiceData.customer.name} (
                      {invoiceData.customer.phone})
                    </p>
                    {invoiceData.customer.email && (
                      <p>
                        <strong>Email:</strong> {invoiceData.customer.email}
                      </p>
                    )}
                    <p>
                      <strong>Fulfillment:</strong>{" "}
                      {invoiceData.shippingMode === "pickup"
                        ? `Boutique Pickup — ${BOUTIQUE_ADDRESS}`
                        : `${invoiceData.shippingLabel} — ${
                            invoiceData.customer.address
                          }, ${invoiceData.customer.postalCode}${
                            invoiceData.customer.country
                              ? `, ${invoiceData.customer.country}`
                              : ""
                          }`}
                    </p>
                    <p>
                      <strong>Payment Proof:</strong>{" "}
                      {invoiceData.proofFileName || "Not attached"}
                    </p>
                  </div>

                  <div className="gz-invoice-lines">
                    {invoiceData.items.map((it, idx) => (
                      <div key={idx} className="gz-invoice-line">
                        <span>
                          {it.name} ({it.size}) × {it.qty}
                        </span>
                        <strong>${it.lineTotal.toFixed(2)}</strong>
                      </div>
                    ))}
                    <div className="gz-invoice-line">
                      <span>{invoiceData.shippingLabel}</span>
                      <strong>${invoiceData.shippingFee.toFixed(2)}</strong>
                    </div>
                  </div>

                  <div className="gz-invoice-grand">
                    <span>
                      {invoiceData.isTestMode
                        ? `Total Paid (Test Mode)`
                        : `Total Paid`}
                    </span>
                    <strong>{invoiceData.paidDisplay}</strong>
                  </div>

                  <div className="gz-invoice-actions">
                    <button
                      type="button"
                      onClick={handlePrintInvoice}
                      className="gz-btn-gold"
                    >
                      Print / Download Invoice
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenWhatsApp}
                      className="gz-btn-outline"
                    >
                      Open WhatsApp to Send Order & Invoice
                    </button>
                  </div>
                </div>
              )}
            </aside>
          </div>
        )}
        {qrPreviewOpen && (
        <div
          className="gz-qr-modal-backdrop"
          onClick={() => setQrPreviewOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="QR Code Full Preview"
        >
          <div
            className="gz-qr-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="gz-qr-modal-top">
              <div>
                <span className="gz-qr-modal-kicker">SCAN TO PAY</span>
                <strong>
                  {SHOP_PAYEE_NAME} • {payableDisplay}
                </strong>
              </div>
              <button
                type="button"
                className="gz-qr-modal-close"
                onClick={() => setQrPreviewOpen(false)}
              >
                ✕ Close
              </button>
            </div>

            <div className="gz-qr-modal-img-wrap">
           <img
  src="/images/gpay-qr.jpeg"
  alt="Full Size Payment QR Code"
  className="gz-qr-modal-img"
/>
            </div>

            <p className="gz-qr-modal-upi">UPI ID: {SHOP_UPI_ID}</p>
          </div>
        </div>
      )}
      </section>
    </div>
  );
}
