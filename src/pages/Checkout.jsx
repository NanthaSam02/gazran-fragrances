import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { jsPDF } from "jspdf";
import {
  SHIPPING_RATES,
  SHIPPING_PREF_KEY,
  calculateShippingFee,
  formatSgd,
  formatShippingCost,
  getFreeShippingStatus,
} from "../utils/shipping";
import "./Checkout.css";

export const TEST_MODE = false;

const CHECKOUT_VAULT_KEY = "gz_checkout_vault_v1";
const SHOP_UEN = "202607390D";
const SHOP_PAYEE_NAME = "Gazran Fragrances";
const SHOP_QR_IMAGE = "/images/gpay-qr.jpeg";
const HITPAY_CARD_URL =
  "https://checkout.hit-pay.com/payment-request/@gazran-global-pte-ltd";
const SHOP_WHATSAPP = "6596622429"; // +65 96622429 (country code without +)
const FORMSUBMIT_ENDPOINT =
  "https://formsubmit.co/ajax/admin@gazranfragrances.com";
const BOUTIQUE_ADDRESS =
  "1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628";

const EMPTY_CUSTOMER = {
  name: "",
  phone: "",
  email: "",
  country: "",
  address: "",
  postalCode: "",
  notes: "",
};

function readCheckoutVault() {
  try {
    const raw = localStorage.getItem(CHECKOUT_VAULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function readInitialShippingMode(vaultInit) {
  if (vaultInit?.shippingMode && SHIPPING_RATES[vaultInit.shippingMode]) {
    return vaultInit.shippingMode;
  }
  try {
    const saved = localStorage.getItem(SHIPPING_PREF_KEY);
    return saved && SHIPPING_RATES[saved] ? saved : "singapore";
  } catch {
    return "singapore";
  }
}

export default function Checkout({ cart = [], cartTotal = 0 }) {
  const vaultInit = readCheckoutVault();

  const [shippingMode, setShippingMode] = useState(() =>
    readInitialShippingMode(vaultInit)
  );
  const [customer, setCustomer] = useState(() => ({
    ...EMPTY_CUSTOMER,
    ...(vaultInit?.customer || {}),
  }));

  const [paymentTab, setPaymentTab] = useState("qr"); // "qr" | "card"
  const [qrRevealed, setQrRevealed] = useState(() =>
    Boolean(vaultInit?.invoiceData || vaultInit?.qrRevealed)
  );
  const [qrExpanded, setQrExpanded] = useState(false);
  const [cardLinkOpened, setCardLinkOpened] = useState(() =>
    Boolean(
      vaultInit?.invoiceData ||
        vaultInit?.cardLinkOpened ||
        vaultInit?.upiAppOpened
    )
  );
  const [qrPreviewOpen, setQrPreviewOpen] = useState(false);
  const [proofFile, setProofFile] = useState(() => vaultInit?.proofFile || null); // { name, size, type, dataUrl }
  const [invoiceData, setInvoiceData] = useState(
    () => vaultInit?.invoiceData || null
  );
  const [paymentConfirmed, setPaymentConfirmed] = useState(() =>
    Boolean(vaultInit?.invoiceData || vaultInit?.paymentConfirmed)
  );
  const [errorMsg, setErrorMsg] = useState("");
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const invoiceRef = useRef(null);
  const proofInputRef = useRef(null);

  const hasOpenedPaymentMethod = qrRevealed || cardLinkOpened;
  const hasRequiredProof = Boolean(proofFile?.name);
  const isOrderVerified = Boolean(
    invoiceData ||
      (hasOpenedPaymentMethod && hasRequiredProof && paymentConfirmed)
  );

  useEffect(() => {
    if (!qrPreviewOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setQrPreviewOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [qrPreviewOpen]);

  useEffect(() => {
    if (!clearConfirmOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setClearConfirmOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [clearConfirmOpen]);

  useEffect(() => {
    const confirmedFlag = Boolean(invoiceData || paymentConfirmed);
    const hasCustomerData = Object.values(customer).some(
      (val) => String(val).trim() !== ""
    );
    const hasVaultData = Boolean(
      invoiceData ||
        proofFile ||
        confirmedFlag ||
        qrRevealed ||
        cardLinkOpened ||
        hasCustomerData ||
        shippingMode !== "singapore"
    );

    if (!hasVaultData) {
      try {
        localStorage.removeItem(CHECKOUT_VAULT_KEY);
      } catch {
        // Ignore storage errors
      }
      return;
    }

    try {
      localStorage.setItem(
        CHECKOUT_VAULT_KEY,
        JSON.stringify({
          shippingMode,
          customer,
          proofFile,
          invoiceData,
          paymentConfirmed: confirmedFlag,
          qrRevealed,
          cardLinkOpened,
        })
      );
    } catch {
      try {
        const compactProof = proofFile
          ? {
              name: proofFile.name,
              size: proofFile.size,
              type: proofFile.type,
              dataUrl: "",
            }
          : null;
        const compactInvoice = invoiceData
          ? { ...invoiceData, proofDataUrl: "" }
          : null;
        localStorage.setItem(
          CHECKOUT_VAULT_KEY,
          JSON.stringify({
            shippingMode,
            customer,
            proofFile: compactProof,
            invoiceData: compactInvoice,
            paymentConfirmed: confirmedFlag,
            qrRevealed,
            cardLinkOpened,
          })
        );
      } catch {
        // Keep everything safely in React state if storage is unavailable
      }
    }
  }, [
    invoiceData,
    proofFile,
    shippingMode,
    customer,
    paymentConfirmed,
    qrRevealed,
    cardLinkOpened,
  ]);

  const handleStartNewOrder = () => {
    setClearConfirmOpen(true);
  };

  const handleConfirmClearOrder = () => {
    try {
      localStorage.removeItem(CHECKOUT_VAULT_KEY);
      localStorage.removeItem(SHIPPING_PREF_KEY);
    } catch {
      // Ignore storage errors
    }

    setClearConfirmOpen(false);
    setInvoiceData(null);
    setProofFile(null);
    setPaymentConfirmed(false);
    setQrRevealed(false);
    setQrExpanded(false);
    setCardLinkOpened(false);
    setQrPreviewOpen(false);
    setErrorMsg("");
    setShippingMode("singapore");
    setCustomer({ ...EMPTY_CUSTOMER });
    if (proofInputRef.current) {
      proofInputRef.current.value = "";
    }
  };

  const activeItems =
    cart.length > 0
      ? cart
      : (invoiceData?.items || []).map((it, idx) => ({
          id: `saved-${idx}`,
          name: it.name,
          selectedSize: it.size || "100ml",
          quantity: it.qty,
          price: it.price,
        }));

  const totalItems = activeItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal =
    cart.length > 0
      ? Number(cartTotal) || 0
      : Number(invoiceData?.subtotal) || 0;
  const sgLiveFee = calculateShippingFee("singapore", subtotal);
  const intlLiveFee = calculateShippingFee("overseas", subtotal);
  const shippingFee = invoiceData
    ? Number(invoiceData.shippingFee) || 0
    : calculateShippingFee(shippingMode, subtotal);
  const grandTotal = subtotal + shippingFee;
  const payableDisplay = formatSgd(grandTotal);
  const shippingStatus = getFreeShippingStatus(shippingMode, subtotal);

  const handleOpenScanner = () => {
    setQrRevealed(true);
    setQrExpanded(true);
    if (errorMsg) setErrorMsg("");
  };

  const handleCollapseScanner = () => {
    setQrExpanded(false);
  };

  const handleOpenCardLinkClick = () => {
    setCardLinkOpened(true);
    if (errorMsg) setErrorMsg("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCustomer((prev) => ({ ...prev, [name]: value }));
    if (errorMsg) setErrorMsg("");
  };

  const handleShippingSelect = (mode) => {
    setShippingMode(mode);
    setErrorMsg("");
    try {
      localStorage.setItem(SHIPPING_PREF_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  };

  const handleProofChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (errorMsg) setErrorMsg("");

    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = typeof reader.result === "string" ? reader.result : "";
        setProofFile({
          name: file.name,
          size: file.size,
          type: file.type,
          dataUrl,
        });
        setInvoiceData((prev) =>
          prev
            ? { ...prev, proofFileName: file.name, proofDataUrl: dataUrl }
            : prev
        );
      };
      reader.readAsDataURL(file);
    } else {
      setProofFile({
        name: file.name,
        size: file.size,
        type: file.type || "",
        dataUrl: "",
      });
      setInvoiceData((prev) =>
        prev ? { ...prev, proofFileName: file.name, proofDataUrl: "" } : prev
      );
    }
  };

  const validateForm = () => {
    if (!customer.name.trim() || !customer.phone.trim()) {
      setErrorMsg("Please enter your Full Name and Phone / WhatsApp number.");
      return false;
    }
    if (shippingMode === "overseas" && !customer.country.trim()) {
      setErrorMsg(
        "Please enter your Destination Country for International Delivery."
      );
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
    if (!hasOpenedPaymentMethod) {
      setErrorMsg(
        'Please open the PayNow QR Scanner ("Open QR Scanner") or click "Pay via Card (HitPay)" before confirming payment.'
      );
      return false;
    }
    if (!hasRequiredProof) {
      setErrorMsg(
        "Payment Proof Screenshot / File is mandatory. Please upload your payment proof first."
      );
      return false;
    }
    setErrorMsg("");
    return true;
  };

  const buildOrderPayload = (
    proofName = proofFile?.name || "",
    proofUrl = proofFile?.dataUrl || ""
  ) => {
    const invoiceNo = `INV-GZ-${Date.now().toString().slice(-6)}`;
    const dateStr = new Date().toLocaleString();
    const paymentMethodUsed =
      paymentTab === "card" && cardLinkOpened
        ? "Debit / Credit Card (HitPay)"
        : qrRevealed && cardLinkOpened
        ? "PayNow QR & Debit / Credit Card (HitPay)"
        : qrRevealed
        ? `PayNow QR (UEN ${SHOP_UEN})`
        : "Debit / Credit Card (HitPay)";

    return {
      invoiceNo,
      dateStr,
      uen: SHOP_UEN,
      paymentMethodUsed,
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
      paidAmount: grandTotal,
      paidDisplay: payableDisplay,
      paymentStatus: `Verified via ${paymentMethodUsed}`,
      proofFileName: proofName,
      proofDataUrl: proofUrl,
    };
  };

  const sendOrderNotificationEmail = async (inv) => {
    const fulfillmentSummary =
      inv.shippingMode === "pickup"
        ? `Boutique Pickup — ${BOUTIQUE_ADDRESS}`
        : `${inv.shippingLabel} — ${inv.customer.address}, ${
            inv.customer.postalCode
          }${inv.customer.country ? `, ${inv.customer.country}` : ""}`;

    const itemsSummary = inv.items
      .map(
        (it) =>
          `${it.name} (${it.size}) x ${it.qty} = ${formatSgd(it.lineTotal)}`
      )
      .join(" | ");

    const totalFormatted = formatSgd(inv.paidAmount ?? inv.total);
    const payload = {
      invoice_no: inv.invoiceNo,
      date: inv.dateStr,
      customer_name: inv.customer.name,
      customer_phone: inv.customer.phone,
      customer_email: inv.customer.email?.trim() || "Not provided",
      fulfillment: fulfillmentSummary,
      items: itemsSummary,
      subtotal: formatSgd(inv.subtotal),
      shipping: `${inv.shippingLabel} (${formatShippingCost(inv.shippingFee)})`,
      total: totalFormatted,
      payment_method: inv.paymentMethodUsed,
      payment_status: inv.paymentStatus,
      payment_proof_status: inv.proofFileName
        ? `Attached (${inv.proofFileName})`
        : "Not attached",
      notes: inv.customer.notes?.trim() || "None",
      _subject: `New Order ${inv.invoiceNo} — ${inv.customer.name} (${totalFormatted})`,
      _template: "table",
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      await fetch(FORMSUBMIT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch {
      // Fail silently so network issues or unactivated FormSubmit never block checkout
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const handlePaymentConfirmToggle = (e) => {
    const checked = e.target.checked;
    if (!checked) {
      if (invoiceData) {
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

    const isFirstConfirmation = !invoiceData;
    const inv =
      invoiceData ||
      buildOrderPayload(proofFile?.name || "", proofFile?.dataUrl || "");
    setInvoiceData(inv);
    setPaymentConfirmed(true);
    setErrorMsg("");

    if (isFirstConfirmation) {
      void sendOrderNotificationEmail(inv);
    }
  };

  const buildWhatsAppText = (inv) => {
    const itemLines = inv.items
      .map(
        (it) =>
          `• ${it.name} (${it.size}) x ${it.qty} = ${formatSgd(it.lineTotal)}`
      )
      .join("\n");

    const shippingCostText = formatShippingCost(inv.shippingFee);
    const fulfillmentText =
      inv.shippingMode === "pickup"
        ? `Boutique Pickup (Free) — ${BOUTIQUE_ADDRESS}`
        : `${inv.shippingLabel} (${shippingCostText}) — ${
            inv.customer.address
          }, ${inv.customer.postalCode}${
            inv.customer.country ? `, ${inv.customer.country}` : ""
          }`;

    return [
      `*GAZRAN 1998 — ORDER & OFFICIAL INVOICE*`,
      `Merchant: ${SHOP_PAYEE_NAME} • UEN: ${inv.uen || SHOP_UEN}`,
      `Invoice No: *${inv.invoiceNo}*`,
      `Date: ${inv.dateStr}`,
      `Payment Status: *${inv.paymentStatus}*`,
      `Payment Proof: *${inv.proofFileName}*`,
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
      `Subtotal: ${formatSgd(inv.subtotal)}`,
      `Shipping (${inv.shippingLabel}): ${shippingCostText}`,
      `Order Total: ${formatSgd(inv.total)}`,
      `*Amount Paid: ${formatSgd(inv.paidAmount ?? inv.total)}*`,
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
    if (!hasOpenedPaymentMethod) {
      setErrorMsg(
        'Please open the PayNow QR Scanner ("Open QR Scanner") or click "Pay via Card (HitPay)" first.'
      );
      return;
    }
    if (!hasRequiredProof) {
      setErrorMsg(
        "Please upload your Payment Proof Screenshot / File before placing/sending your order."
      );
      return;
    }
    if (!paymentConfirmed || !invoiceData) {
      setErrorMsg(
        'Please tick "I have completed the payment" to verify and lock your Official Invoice.'
      );
      return;
    }

    const waUrl = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(
      buildWhatsAppText(invoiceData)
    )}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handleDownloadInvoicePdf = () => {
    if (!isOrderVerified || !invoiceData) {
      setErrorMsg(
        "Complete payment method opening, payment proof upload, and confirmation to download your PDF invoice."
      );
      return;
    }

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 16;
    const contentWidth = pageWidth - margin * 2;
    const rightX = pageWidth - margin;
    const qtyColX = 148;

    const pdfPaidText = formatSgd(
      invoiceData.paidAmount ?? invoiceData.total
    );

    doc.setFillColor(51, 37, 31);
    doc.rect(0, 0, pageWidth, 38, "F");

    doc.setTextColor(246, 241, 232);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("GAZRAN 1998", margin, 17);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(216, 199, 174);
    doc.text(
      `Extrait de Parfum • UEN: ${invoiceData.uen || SHOP_UEN}`,
      margin,
      24
    );

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(180, 147, 91);
    doc.text("OFFICIAL INVOICE", rightX, 16, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(246, 241, 232);
    doc.text(`Invoice: ${invoiceData.invoiceNo}`, rightX, 23, {
      align: "right",
    });
    doc.text(`Date: ${invoiceData.dateStr}`, rightX, 29, { align: "right" });

    doc.setDrawColor(180, 147, 91);
    doc.setLineWidth(0.7);
    doc.line(0, 38, pageWidth, 38);

    let y = 48;

    doc.setFillColor(246, 241, 232);
    doc.setDrawColor(182, 163, 137);
    doc.roundedRect(margin, y, contentWidth, 11, 2, 2, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(73, 82, 58);
    doc.text(`Payment Status: ${invoiceData.paymentStatus}`, margin + 4, y + 7);
    y += 18;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(51, 37, 31);
    doc.text("BILLED TO & FULFILLMENT", margin, y);
    y += 2.5;
    doc.setDrawColor(180, 147, 91);
    doc.setLineWidth(0.4);
    doc.line(margin, y, rightX, y);
    y += 6;

    const fulfillmentLine =
      invoiceData.shippingMode === "pickup"
        ? `Boutique Pickup — ${BOUTIQUE_ADDRESS}`
        : `${invoiceData.shippingLabel} — ${invoiceData.customer.address}, ${
            invoiceData.customer.postalCode
          }${
            invoiceData.customer.country
              ? `, ${invoiceData.customer.country}`
              : ""
          }`;

    const detailRows = [
      `Customer: ${invoiceData.customer.name} (${invoiceData.customer.phone})`,
      invoiceData.customer.email
        ? `Email: ${invoiceData.customer.email}`
        : null,
      `Fulfillment: ${fulfillmentLine}`,
      invoiceData.customer.notes
        ? `Notes: ${invoiceData.customer.notes}`
        : null,
      `Payment Proof: ${invoiceData.proofFileName || "Verified"}`,
    ].filter(Boolean);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(51, 37, 31);

    detailRows.forEach((line) => {
      const wrapped = doc.splitTextToSize(line, contentWidth);
      doc.text(wrapped, margin, y);
      y += wrapped.length * 5.2;
    });

    y += 5;

    doc.setFillColor(216, 199, 174);
    doc.rect(margin, y, contentWidth, 8.5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(51, 37, 31);
    doc.text("ITEM", margin + 3, y + 5.8);
    doc.text("QTY", qtyColX, y + 5.8, { align: "right" });
    doc.text("AMOUNT", rightX - 3, y + 5.8, { align: "right" });
    y += 13;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    const drawRow = (label, qtyText, amountText) => {
      const wrappedLabel = doc.splitTextToSize(label, 112);
      const rowHeight = Math.max(wrappedLabel.length * 5.2, 6);
      if (y + rowHeight > pageHeight - 35) {
        doc.addPage();
        y = margin + 4;
      }

      doc.setTextColor(51, 37, 31);
      doc.text(wrappedLabel, margin + 3, y);
      doc.text(String(qtyText), qtyColX, y, { align: "right" });
      doc.text(amountText, rightX - 3, y, { align: "right" });

      y += rowHeight + 2;
      doc.setDrawColor(216, 199, 174);
      doc.setLineWidth(0.25);
      doc.line(margin, y - 1, rightX, y - 1);
      y += 3.5;
    };

    invoiceData.items.forEach((it) => {
      drawRow(`${it.name} (${it.size})`, it.qty, formatSgd(it.lineTotal));
    });

    drawRow(
      `Shipping (${invoiceData.shippingLabel})`,
      1,
      formatShippingCost(invoiceData.shippingFee)
    );

    y += 3;
    if (y + 34 > pageHeight - margin) {
      doc.addPage();
      y = margin + 4;
    }

    const totalsLabelX = 128;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(51, 37, 31);

    doc.text("Subtotal:", totalsLabelX, y);
    doc.text(formatSgd(invoiceData.subtotal), rightX - 3, y, {
      align: "right",
    });
    y += 6;

    doc.text("Shipping Fee:", totalsLabelX, y);
    doc.text(formatShippingCost(invoiceData.shippingFee), rightX - 3, y, {
      align: "right",
    });
    y += 6;

    doc.setFont("helvetica", "bold");
    doc.text("Order Total:", totalsLabelX, y);
    doc.text(formatSgd(invoiceData.total), rightX - 3, y, {
      align: "right",
    });
    y += 5;

    doc.setDrawColor(51, 37, 31);
    doc.setLineWidth(0.5);
    doc.line(totalsLabelX, y, rightX, y);
    y += 7;

    doc.setFillColor(246, 241, 232);
    doc.setDrawColor(180, 147, 91);
    doc.roundedRect(
      totalsLabelX - 4,
      y - 5,
      rightX - totalsLabelX + 4,
      10,
      2,
      2,
      "FD"
    );
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(73, 82, 58);
    doc.text("Amount Paid:", totalsLabelX, y + 1.5);
    doc.text(pdfPaidText, rightX - 3, y + 1.5, { align: "right" });
    y += 14;

    if (invoiceData.proofDataUrl) {
      try {
        const imgProps = doc.getImageProperties(invoiceData.proofDataUrl);
        const maxImgW = 86;
        const maxImgH = 96;
        const ratio = Math.min(
          maxImgW / imgProps.width,
          maxImgH / imgProps.height
        );
        const renderW = imgProps.width * ratio;
        const renderH = imgProps.height * ratio;

        if (y + renderH + 20 > pageHeight - margin) {
          doc.addPage();
          y = margin + 4;
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(51, 37, 31);
        doc.text(
          `Attached Payment Proof (${invoiceData.proofFileName || "Image"})`,
          margin,
          y
        );
        y += 5;

        const imgFormat =
          imgProps.fileType === "PNG" || imgProps.fileType === "JPEG"
            ? imgProps.fileType
            : "JPEG";

        doc.setDrawColor(180, 147, 91);
        doc.setLineWidth(0.4);
        doc.rect(margin - 1, y - 1, renderW + 2, renderH + 2);
        doc.addImage(
          invoiceData.proofDataUrl,
          imgFormat,
          margin,
          y,
          renderW,
          renderH
        );
      } catch {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(9.5);
        doc.text(
          `Payment proof attached: ${invoiceData.proofFileName}`,
          margin,
          y
        );
      }
    }

    doc.save(`${invoiceData.invoiceNo}.pdf`);
  };

  return (
    <div className="gz-checkout-page">
      <section className="gz-checkout-hero gz-fade-up">
        <div className="gz-checkout-hero-glow" />
        <p className="gz-checkout-kicker">
          {SHOP_PAYEE_NAME} • UEN {SHOP_UEN} • Checkout
        </p>
        <h1 className="gz-checkout-title">COMPLETE YOUR ORDER</h1>
        <p className="gz-checkout-subtitle">
          Select delivery or boutique pickup, open the shop QR scanner or UPI
          app, upload mandatory payment proof, confirm payment to lock your
          Official Invoice, and send your order on WhatsApp.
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
                    <strong className="gz-shipping-price">
                      {sgLiveFee === 0 ? "Free" : "SGD $10"}
                    </strong>
                    <small className="gz-shipping-sub">
                      {sgLiveFee === 0
                        ? "Free unlocked (above SGD $150)"
                        : "Free above SGD $150"}
                    </small>
                  </button>

                  <button
                    type="button"
                    disabled={paymentConfirmed}
                    className={`gz-shipping-card ${
                      shippingMode === "overseas" ? "active" : ""
                    }`}
                    onClick={() => handleShippingSelect("overseas")}
                  >
                    <span className="gz-shipping-name">
                      International Delivery
                    </span>
                    <strong className="gz-shipping-price">
                      {intlLiveFee === 0 ? "Free" : "SGD $25"}
                    </strong>
                    <small className="gz-shipping-sub">
                      {intlLiveFee === 0
                        ? "Free unlocked (above SGD $250)"
                        : "Free above SGD $250"}
                    </small>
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
                    <strong className="gz-shipping-price">Free</strong>
                    <small className="gz-shipping-sub">Showroom pickup</small>
                  </button>
                </div>

                {!paymentConfirmed && (
                  <p
                    className={`gz-shipping-threshold-banner ${
                      shippingStatus.qualified ? "is-free" : ""
                    }`}
                  >
                    {shippingStatus.message}
                  </p>
                )}
{paymentConfirmed && (
                  <p className="gz-shipping-locked-note">
                    Locked after invoice confirmation. To change delivery or
                    pickup, use <strong>Start New Order / Clear Invoice</strong>{" "}
                    on your Official Invoice.
                  </p>
                )}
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
                          placeholder="e.g. Malaysia, UAE, UK, Australia"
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
{isOrderVerified && invoiceData && (
                <div className="gz-mobile-invoice-jump">
                  <div>
                    <span>Invoice Ready • {invoiceData.invoiceNo}</span>
                    <small>
                      {formatSgd(invoiceData.paidAmount ?? invoiceData.total)}
                    </small>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      invoiceRef.current?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      })
                    }
                  >
                    View Invoice ↓
                  </button>
                </div>
              )}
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
                    placeholder="+65 ..."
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

              {/* 03. Double Tab Payment: PayNow QR & Debit / Credit Card (HitPay) */}
              <div className="gz-checkout-card gz-qr-section gz-fade-up">
                <div className="gz-step-head">
                  <span className="gz-step-num">03</span>
                  <h2>Shop Payment & Verification</h2>
                </div>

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
                    PayNow (QR)
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={paymentTab === "card"}
                    className={`gz-pay-tab ${
                      paymentTab === "card" ? "active" : ""
                    }`}
                    onClick={() => {
                      setPaymentTab("card");
                      setQrExpanded(false);
                    }}
                  >
                    Debit / Credit Card
                  </button>
                </div>

                {paymentTab === "qr" ? (
                  <div className="gz-reveal">
                    <p className="gz-qr-hint">
                      Pay via <strong>PayNow (UEN {SHOP_UEN})</strong>. Tap{" "}
                      <strong>Open QR Scanner</strong> to reveal the QR code and
                      pay <strong>{payableDisplay}</strong>.
                    </p>

                    <div
                      className={`gz-qr-stage ${
                        qrExpanded ? "is-open" : "is-locked"
                      }`}
                    >
                      {!qrExpanded ? (
                        <div className="gz-qr-collapsed-card">
                          <p className="gz-qr-collapsed-copy">
                            PayNow QR scanner is hidden by default to keep your
                            checkout clean. Tap below to reveal the QR code and
                            pay <strong>{payableDisplay}</strong>.
                          </p>
                          <button
                            type="button"
                            className="gz-open-scan-btn"
                            aria-expanded={false}
                            onClick={handleOpenScanner}
                          >
                            <span className="gz-scan-dot" />
                            Open QR Scanner
                          </button>

                          <div className="gz-qr-status-row">
                            <span>
                              {qrRevealed
                                ? `PayNow UEN ${SHOP_UEN} Ready ✓`
                                : `PayNow UEN: ${SHOP_UEN}`}
                            </span>
                            <strong>{payableDisplay}</strong>
                          </div>
                        </div>
                      ) : (
                        <div className="gz-qr-expanded-body gz-reveal">
                          <div className="gz-qr-expanded-bar">
                            <span className="gz-qr-active-pill">
                              Scanner Opened ✓
                            </span>
                            <button
                              type="button"
                              className="gz-qr-collapse-btn"
                              aria-expanded={true}
                              onClick={handleCollapseScanner}
                            >
                              Hide QR ↑
                            </button>
                          </div>

                          <div
                            className="gz-qr-box gz-qr-box-clickable"
                            role="button"
                            tabIndex={0}
                            aria-label="Preview full-size PayNow QR code"
                            onClick={() => setQrPreviewOpen(true)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setQrPreviewOpen(true);
                              }
                            }}
                          >
                            <img
                              src={SHOP_QR_IMAGE}
                              alt={`${SHOP_PAYEE_NAME} PayNow QR Code`}
                              className="gz-qr-img clear"
                            />
                            <div className="gz-scan-beam" aria-hidden="true" />
                          </div>

                          <div className="gz-qr-preview-bar">
                            <button
                              type="button"
                              className="gz-qr-center-preview-btn"
                              onClick={() => setQrPreviewOpen(true)}
                            >
                              ↗ Preview
                            </button>
                          </div>

                          <div className="gz-qr-meta-row">
                            <span>PayNow UEN: {SHOP_UEN}</span>
                            <span>Merchant: {SHOP_PAYEE_NAME}</span>
                          </div>

                          <div className="gz-qr-status-row">
                            <span>
                              Scanner Opened ✓ — Tap QR or Preview to enlarge
                            </span>
                            <strong>{payableDisplay}</strong>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="gz-card-pay-panel gz-reveal">
                    <span className="gz-card-pay-kicker">
                      Debit / Credit Card • HitPay Secure Checkout
                    </span>

                    <p className="gz-qr-hint">
                      Click <strong>Pay via Card (HitPay)</strong> below to open
                      our secure HitPay page in a new tab and enter your exact
                      order total in <strong>SGD</strong>.
                    </p>

                    <div className="gz-card-amount-box">
                      <div>
                        <span className="gz-card-amount-label">
                          Order Total to Enter (SGD)
                        </span>
                        <strong className="gz-card-amount-val">
                          {payableDisplay}
                        </strong>
                      </div>
                      <span className="gz-card-merchant-tag">
                        {SHOP_PAYEE_NAME}
                      </span>
                    </div>

                    <a
                      href={HITPAY_CARD_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleOpenCardLinkClick}
                      className="gz-hitpay-btn"
                    >
                      Pay via Card (HitPay) ↗
                    </a>

                    <div className="gz-qr-status-row gz-card-pay-status">
                      <span>
                        {cardLinkOpened
                          ? "HitPay Opened ✓ — Upload card receipt below"
                          : "After card payment, upload your receipt screenshot below"}
                      </span>
                      <strong>{payableDisplay}</strong>
                    </div>
                  </div>
                )}

                {/* Mandatory Proof Upload + Verification Checklist + Confirmation Checkbox */}
                <div className="gz-proof-confirm-box">
                  <div className="gz-proof-upload-wrap">
                    <label htmlFor="gz-proof-file" className="gz-proof-label">
                      Payment Proof Screenshot / File (Required *)
                    </label>
                    <input
                      ref={proofInputRef}
                      id="gz-proof-file"
                      type="file"
                      accept="image/*,.pdf"
                      required
                      onChange={handleProofChange}
                      className="gz-proof-input"
                    />
                    {proofFile ? (
                      <div className="gz-proof-attached">
                        {proofFile.dataUrl && (
                          <img
                            src={proofFile.dataUrl}
                            alt="Uploaded payment proof"
                            className="gz-proof-thumb"
                          />
                        )}
                        <span>Attached Proof: {proofFile.name} ✓</span>
                      </div>
                    ) : (
                      <small className="gz-proof-req-hint">
                        Required: Upload payment screenshot or receipt to verify
                        and place your order.
                      </small>
                    )}
                  </div>

                  <div className="gz-verify-status-list">
                    <span
                      className={
                        hasOpenedPaymentMethod ? "is-done" : "is-pending"
                      }
                    >
                      {hasOpenedPaymentMethod ? "✓" : "•"} PayNow QR or Card
                      Link Opened
                    </span>
                    <span className={hasRequiredProof ? "is-done" : "is-pending"}>
                      {hasRequiredProof ? "✓" : "•"} Payment Proof Uploaded
                    </span>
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
                      I have completed the payment to {SHOP_PAYEE_NAME} and
                      uploaded proof
                      {paymentConfirmed && " (Verified • Invoice Locked)"}
                    </span>
                  </label>
                </div>

                {errorMsg && <p className="gz-error-text">{errorMsg}</p>}

                <button
                  type="button"
                  className="gz-wa-pay-btn"
                  onClick={handleOpenWhatsApp}
                >
                  <span>Open WhatsApp (Order Details)</span>
                  <span className="gz-btn-arrow">→</span>
                </button>
              </div>
            </div>

            {/* Right Column: Order Summary + Persistent Official Invoice */}
            <aside className="gz-checkout-right">
              <div className="gz-checkout-card gz-summary-sticky gz-fade-up">
                <h2>Order Summary ({totalItems})</h2>

                <div className="gz-summary-items">
                  {activeItems.map((item) => (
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
                        {formatSgd(Number(item.price) * item.quantity)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="gz-summary-breakdown">
                  <div className="gz-summary-line">
                    <span>Subtotal</span>
                    <span>{formatSgd(subtotal)}</span>
                  </div>
                  <div className="gz-summary-line">
                    <span>
                      {invoiceData?.shippingLabel ||
                        SHIPPING_RATES[shippingMode].label}
                    </span>
                    <span
                      className={
                        shippingFee === 0 ? "gz-summary-free-val" : ""
                      }
                    >
                      {formatShippingCost(shippingFee)}
                    </span>
                  </div>
                </div>

                <div className="gz-summary-total-row">
                  <span>Grand Total</span>
                  <strong className="gz-grand-total-val">
                    {formatSgd(grandTotal)}
                  </strong>
                </div>
              </div>

              {isOrderVerified && invoiceData && (
                <div className="gz-invoice-card gz-reveal" ref={invoiceRef}>
                  <div className="gz-invoice-header">
                    <div>
                      <p className="gz-invoice-kicker">OFFICIAL INVOICE</p>
                      <h3>{invoiceData.invoiceNo}</h3>
                      <small>{invoiceData.dateStr}</small>
                      <small className="gz-invoice-uen">
                        {SHOP_PAYEE_NAME} • UEN: {invoiceData.uen || SHOP_UEN}
                      </small>
                    </div>
                    <div className="gz-invoice-header-badges">
                      <span className="gz-invoice-saved-pill">
                        ● Saved & Locked
                      </span>
                      <span className="gz-invoice-badge">
                        {invoiceData.paymentStatus}
                      </span>
                    </div>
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
                    {invoiceData.customer.notes && (
                      <p>
                        <strong>Notes:</strong> {invoiceData.customer.notes}
                      </p>
                    )}
                    <p>
                      <strong>Payment Proof:</strong>{" "}
                      {invoiceData.proofFileName}
                    </p>
                  </div>

                  <div className="gz-invoice-lines">
                    {invoiceData.items.map((it, idx) => (
                      <div key={idx} className="gz-invoice-line">
                        <span>
                          {it.name} ({it.size}) × {it.qty}
                        </span>
                        <strong>{formatSgd(it.lineTotal)}</strong>
                      </div>
                    ))}
                    <div className="gz-invoice-line">
                      <span>{invoiceData.shippingLabel}</span>
                      <strong>
                        {formatShippingCost(invoiceData.shippingFee)}
                      </strong>
                    </div>
                  </div>

                  <div className="gz-invoice-grand">
                    <span>Total Paid</span>
                    <strong>
                      {formatSgd(invoiceData.paidAmount ?? invoiceData.total)}
                    </strong>
                  </div>

                  {invoiceData.proofDataUrl && (
                    <div className="gz-invoice-proof-box">
                      <div className="gz-invoice-proof-head">
                        <span>
                          Saved Proof ({invoiceData.proofFileName || "Image"})
                        </span>
                        <a
                          href={invoiceData.proofDataUrl}
                          download={
                            invoiceData.proofFileName || "payment-proof.jpg"
                          }
                          className="gz-proof-dl-link"
                        >
                          Download Proof
                        </a>
                      </div>
                      <img
                        src={invoiceData.proofDataUrl}
                        alt="Saved payment proof"
                        className="gz-invoice-proof-img"
                      />
                    </div>
                  )}

                  <div className="gz-invoice-actions">
                    <button
                      type="button"
                      onClick={handleDownloadInvoicePdf}
                      className="gz-btn-gold"
                    >
                      Download PDF Invoice
                    </button>
                    {invoiceData.proofDataUrl && (
                      <a
                        href={invoiceData.proofDataUrl}
                        download={
                          invoiceData.proofFileName || "payment-proof.jpg"
                        }
                        className="gz-btn-outline"
                      >
                        Download Proof
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={handleOpenWhatsApp}
                      className="gz-btn-outline"
                    >
                      Open WhatsApp (Order Details)
                    </button>
                    <button
                      type="button"
                      onClick={handleStartNewOrder}
                      className="gz-btn-clear-order"
                    >
                      Start New Order / Clear Invoice
                    </button>
                  </div>
                </div>
              )}
            </aside>
          </div>
        )}

        {qrPreviewOpen &&
          createPortal(
            <div
              className="gz-qr-modal-backdrop"
              onClick={() => setQrPreviewOpen(false)}
              role="dialog"
              aria-modal="true"
              aria-label="PayNow QR Code Full Preview"
            >
              <div
                className="gz-qr-modal-card"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="gz-qr-modal-top">
                  <div>
                    <span className="gz-qr-modal-kicker">
                      PAYNOW • SCAN TO PAY
                    </span>
                    <strong>
                      {SHOP_PAYEE_NAME} • {payableDisplay}
                    </strong>
                  </div>
                  <button
                    type="button"
                    className="gz-qr-modal-close"
                    aria-label="Close QR preview"
                    onClick={() => setQrPreviewOpen(false)}
                  >
                    ×
                  </button>
                </div>

                <div className="gz-qr-modal-img-wrap">
                  <img
                    src={SHOP_QR_IMAGE}
                    alt={`${SHOP_PAYEE_NAME} Full Size PayNow QR Code`}
                    className="gz-qr-modal-img"
                  />
                </div>

                <p className="gz-qr-modal-upi">
                  PayNow UEN: {SHOP_UEN} • {SHOP_PAYEE_NAME}
                </p>
              </div>
            </div>,
            document.body
          )}

        {clearConfirmOpen &&
          createPortal(
            <div
              className="gz-warn-modal-backdrop"
              onClick={() => setClearConfirmOpen(false)}
              role="dialog"
              aria-modal="true"
              aria-labelledby="gz-warn-modal-title"
            >
              <div
                className="gz-warn-modal-card"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="gz-warn-icon-badge" aria-hidden="true">
                  ⚠
                </div>
                <span className="gz-warn-kicker">Warning</span>
                <h3 id="gz-warn-modal-title" className="gz-warn-title">
                  Clear Saved Invoice & Start New Order?
                </h3>
                <p className="gz-warn-desc">
                  This action will permanently remove your saved Official Invoice,
                  attached payment proof, and checkout details from this page.
                  Please download your PDF invoice first if needed.
                </p>

                <div className="gz-warn-actions">
                  <button
                    type="button"
                    className="gz-warn-cancel-btn"
                    onClick={() => setClearConfirmOpen(false)}
                  >
                    Cancel, Keep Invoice
                  </button>
                  <button
                    type="button"
                    className="gz-warn-confirm-btn"
                    onClick={handleConfirmClearOrder}
                  >
                    Yes, Clear & Start New
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}
      </section>
    </div>
  );
}