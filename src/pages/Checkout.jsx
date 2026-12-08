import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import { products1 } from "../data/products1";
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
const SHOP_WHATSAPP = "6596622429";
const FORMSUBMIT_ENDPOINT =
  "https://formsubmit.co/ajax/admin@gazranfragrances.com";
const BOUTIQUE_ADDRESS =
  "1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628";

const EMPTY_CUSTOMER = {
  name: "",
  phone: "",
  email: "",
  address: "",
  postalCode: "",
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

function createInvoiceMeta() {
  return {
    invoiceNo: `INV-GZ-${Date.now().toString().slice(-6)}`,
    dateStr: new Date().toLocaleString(),
  };
}

function getItemScentFamily(item) {
  if (item?.scentFamily) return item.scentFamily;
  const matched = products1.find(
    (p) => (item?.id && p.id === item.id) || (item?.name && p.name === item.name)
  );
  return matched?.scentFamily || "";
}

function formatInvoiceItemLabel(item) {
  const scentFamily = getItemScentFamily(item);
  const sizeLabel = item?.size || item?.selectedSize || "100ml";
  return scentFamily
    ? `${item.name} — ${scentFamily} (${sizeLabel})`
    : `${item.name} (${sizeLabel})`;
}

export default function Checkout({ cart = [], cartTotal = 0, clearCart }) {
  const navigate = useNavigate();
  const vaultInit = readCheckoutVault();

  const [shippingMode, setShippingMode] = useState(() =>
    readInitialShippingMode(vaultInit)
  );
  const [customer, setCustomer] = useState(() => ({
    ...EMPTY_CUSTOMER,
    name: vaultInit?.customer?.name || "",
    phone: vaultInit?.customer?.phone || "",
    email: vaultInit?.customer?.email || "",
    address: vaultInit?.customer?.address || "",
    postalCode: vaultInit?.customer?.postalCode || "",
  }));

  const [paymentTab, setPaymentTab] = useState(() =>
    vaultInit?.paymentTab === "card" ? "card" : "paynow"
  );
  const [qrRevealed, setQrRevealed] = useState(() =>
    Boolean(vaultInit?.invoiceData || vaultInit?.qrRevealed)
  );
  const [qrExpanded, setQrExpanded] = useState(false);
  const [cardLinkOpened, setCardLinkOpened] = useState(() =>
    Boolean(vaultInit?.invoiceData || vaultInit?.cardLinkOpened)
  );
  const [qrPreviewOpen, setQrPreviewOpen] = useState(false);
  const [proofFile, setProofFile] = useState(() => vaultInit?.proofFile || null);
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
  const hasUploadedProof = Boolean(proofFile?.name);
  const hasValidDetails = Boolean(
    customer.name.trim() &&
      customer.phone.trim() &&
      customer.email.trim() &&
      customer.email.includes("@") &&
      (shippingMode === "pickup" ||
        (customer.address.trim() && customer.postalCode.trim()))
  );
  const canPlaceOrder =
    hasOpenedPaymentMethod && hasUploadedProof && hasValidDetails;

  const isOrderVerified = Boolean(
    invoiceData &&
      paymentConfirmed &&
      hasOpenedPaymentMethod &&
      hasUploadedProof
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
        shippingMode !== "singapore" ||
        paymentTab !== "paynow"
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
          paymentTab,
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
            paymentTab,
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
    paymentTab,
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

    document.body.style.overflow = "";
    setClearConfirmOpen(false);
    setInvoiceData(null);
    setProofFile(null);
    setPaymentConfirmed(false);
    setQrRevealed(false);
    setQrExpanded(false);
    setCardLinkOpened(false);
    setQrPreviewOpen(false);
    setPaymentTab("paynow");
    setErrorMsg("");
    setShippingMode("singapore");
    setCustomer({ ...EMPTY_CUSTOMER });
    if (proofInputRef.current) {
      proofInputRef.current.value = "";
    }
    if (typeof clearCart === "function") {
      clearCart();
    }

    navigate("/shop");
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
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

  const handleSelectPaymentMethod = (tab) => {
    if (paymentConfirmed) return;
    setPaymentTab(tab);
    if (tab !== "paynow") {
      setQrExpanded(false);
    }
    if (errorMsg) setErrorMsg("");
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
    if (paymentConfirmed) return;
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
    if (!customer.email.trim() || !customer.email.includes("@")) {
      setErrorMsg("Please enter a valid Email Address for your invoice.");
      return false;
    }
    if (
      shippingMode !== "pickup" &&
      (!customer.address.trim() || !customer.postalCode.trim())
    ) {
      setErrorMsg("Please enter your Delivery Address and Postal Code.");
      return false;
    }
    if (!hasOpenedPaymentMethod) {
  setErrorMsg("Please pay");
  return false;
}
    if (!hasUploadedProof) {
      setErrorMsg(
        "Please upload your payment receipt or screenshot before placing your order."
      );
      return false;
    }
    setErrorMsg("");
    return true;
  };

  const buildOrderPayload = ({
    invoiceNo,
    dateStr,
    proofName = proofFile?.name || "",
    proofUrl = proofFile?.dataUrl || "",
  }) => {
    const paymentMethodUsed =
      paymentTab === "card"
        ? "Debit / Credit Card (HitPay)"
        : `PayNow (QR — UEN ${SHOP_UEN})`;

    const effectiveShippingMode =
      SHIPPING_RATES[shippingMode]?.key || "singapore";

    return {
      invoiceNo,
      dateStr,
      uen: SHOP_UEN,
      paymentMethodUsed,
      shippingMode: effectiveShippingMode,
      shippingLabel: SHIPPING_RATES[effectiveShippingMode].label,
      shippingFee,
      customer: { ...customer },
      items: cart.map((item) => ({
        id: item.id,
        name: item.name,
        scentFamily: getItemScentFamily(item),
        size: item.selectedSize || "100ml",
        qty: item.quantity,
        price: Number(item.price),
        lineTotal: Number(item.price) * item.quantity,
      })),
      subtotal,
      total: grandTotal,
      paidAmount: grandTotal,
      proofFileName: proofName,
      proofDataUrl: proofUrl,
      paymentStatus: `${paymentMethodUsed}`,
    };
  };

  const sendOrderNotificationEmail = async (inv) => {
    const itemsSummary = inv.items
      .map(
        (it) =>
          `${formatInvoiceItemLabel(it)} x ${it.qty} = ${formatSgd(it.lineTotal)}`
      )
      .join(" | ");

    const shippingCostText = formatShippingCost(inv.shippingFee);
    const fulfillmentSummary =
      inv.shippingMode === "pickup"
        ? `Boutique Pickup (Free) — ${BOUTIQUE_ADDRESS}`
        : `${inv.shippingLabel} (${shippingCostText}) — ${inv.customer.address}, ${inv.customer.postalCode}`;

    const totalFormatted = formatSgd(inv.total);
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
      // Fail silently so network issues never block checkout
    } finally {
      clearTimeout(timeoutId);
    }
  };

  const buildWhatsAppText = (inv) => {
    const itemLines = inv.items
      .map(
        (it) =>
          `• ${formatInvoiceItemLabel(it)} x ${it.qty} = ${formatSgd(it.lineTotal)}`
      )
      .join("\n");

    const shippingCostText = formatShippingCost(inv.shippingFee);
    const fulfillmentText =
      inv.shippingMode === "pickup"
        ? `Boutique Pickup (Free) — ${BOUTIQUE_ADDRESS}`
        : `${inv.shippingLabel} (${shippingCostText}) — ${inv.customer.address}, ${inv.customer.postalCode}`;

    return [
      `*GAZRAN 1998 — ORDER & OFFICIAL INVOICE*`,
      `Merchant: ${SHOP_PAYEE_NAME} • UEN: ${inv.uen || SHOP_UEN}`,
      `Invoice No: *${inv.invoiceNo}*`,
      `Date: ${inv.dateStr}`,
      `Payment Method: *${inv.paymentMethodUsed || inv.paymentStatus}*`,
      inv.proofFileName ? `Payment Proof: *${inv.proofFileName}*` : null,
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
      `*Order Total: ${formatSgd(inv.total)}*`,
    ]
      .filter(Boolean)
      .join("\n");
  };

  const handleCompleteOrder = () => {
    if (cart.length === 0 && !invoiceData) {
      setErrorMsg("Your bag is empty.");
      return;
    }

    if (invoiceData && isOrderVerified) {
      const waUrl = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(
        buildWhatsAppText(invoiceData)
      )}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
      return;
    }

    if (!validateForm() || !canPlaceOrder) return;

    const { invoiceNo, dateStr } = createInvoiceMeta();
    const inv = buildOrderPayload({
      invoiceNo,
      dateStr,
      proofName: proofFile?.name || "",
      proofUrl: proofFile?.dataUrl || "",
    });
    setInvoiceData(inv);
    setPaymentConfirmed(true);
    setErrorMsg("");

    void sendOrderNotificationEmail(inv);

    const waUrl = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(
      buildWhatsAppText(inv)
    )}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handleOpenWhatsApp = () => {
    if (!isOrderVerified || !invoiceData) return;
    const waUrl = `https://wa.me/${SHOP_WHATSAPP}?text=${encodeURIComponent(
      buildWhatsAppText(invoiceData)
    )}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handleDownloadInvoicePdf = () => {
    if (!isOrderVerified || !invoiceData) return;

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
    doc.text(`Payment Method: ${invoiceData.paymentStatus}`, margin + 4, y + 7);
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
        : `${invoiceData.shippingLabel} — ${invoiceData.customer.address}, ${invoiceData.customer.postalCode}`;

    const detailRows = [
      `Customer: ${invoiceData.customer.name} (${invoiceData.customer.phone})`,
      invoiceData.customer.email
        ? `Email: ${invoiceData.customer.email}`
        : null,
      `Fulfillment: ${fulfillmentLine}`,
      invoiceData.proofFileName
        ? `Payment Proof: ${invoiceData.proofFileName}`
        : null,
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
      drawRow(formatInvoiceItemLabel(it), it.qty, formatSgd(it.lineTotal));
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
    doc.text("Order Total:", totalsLabelX, y + 1.5);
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
          {SHOP_PAYEE_NAME} • UEN {SHOP_UEN}
        </p>
        <h1 className="gz-checkout-title">COMPLETE YOUR ORDER</h1>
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
            {/* Left Column: Streamlined Shopify-Style Form */}
            <div className="gz-checkout-left">
              <div className="gz-checkout-sheet gz-fade-up">
                {/* 1. Contact */}
                <div className="gz-form-section">
                  <div className="gz-section-head-row">
                    <h2>Contact</h2>
                    {!paymentConfirmed && (
                      <Link to="/cart" className="gz-edit-bag-link">
                        Edit Bag
                      </Link>
                    )}
                  </div>

                  <div className="gz-form-group">
                    <div className="gz-field-block">
                      <label htmlFor="gz-name">Full Name *</label>
                      <input
                        id="gz-name"
                        type="text"
                        name="name"
                        disabled={paymentConfirmed}
                        value={customer.name}
                        onChange={handleChange}
                        placeholder="Full name"
                      />
                    </div>

                    <div className="gz-field-row-2">
                      <div className="gz-field-block">
                        <label htmlFor="gz-phone">
                          Phone / WhatsApp *
                        </label>
                        <input
                          id="gz-phone"
                          type="tel"
                          name="phone"
                          disabled={paymentConfirmed}
                          value={customer.phone}
                          onChange={handleChange}
                          placeholder="+65 ..."
                        />
                      </div>

                      <div className="gz-field-block">
                        <label htmlFor="gz-email">
                          Email Address *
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
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Delivery */}
                <div className="gz-form-section">
                  <div className="gz-section-head-row">
                    <h2>Delivery</h2>
                    <span className="gz-section-meta-badge">
                      {SHIPPING_RATES[shippingMode].label} (
                      {shippingFee === 0 ? "Free" : formatSgd(shippingFee)})
                    </span>
                  </div>

                  <div
                    className="gz-delivery-switch"
                    role="radiogroup"
                    aria-label="Fulfillment Method"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={shippingMode === "singapore"}
                      disabled={paymentConfirmed}
                      className={`gz-delivery-pill ${
                        shippingMode === "singapore" ? "active" : ""
                      }`}
                      onClick={() => handleShippingSelect("singapore")}
                    >
                      <span>Singapore Delivery</span>
                      <strong>
                        {sgLiveFee === 0 ? "Free (> SGD $150)" : "SGD $10"}
                      </strong>
                    </button>

                    <button
                      type="button"
                      role="radio"
                      aria-checked={shippingMode === "pickup"}
                      disabled={paymentConfirmed}
                      className={`gz-delivery-pill ${
                        shippingMode === "pickup" ? "active" : ""
                      }`}
                      onClick={() => handleShippingSelect("pickup")}
                    >
                      <span>Boutique Pickup</span>
                      <strong>Free</strong>
                    </button>
                  </div>

                  {shippingMode === "pickup" ? (
                    <div className="gz-pickup-box gz-reveal">
                      <strong>Showroom Pickup Location</strong>
                      <p>{BOUTIQUE_ADDRESS}</p>
                    </div>
                  ) : (
                    <div className="gz-form-group gz-reveal">
                      <div className="gz-field-block">
                        <label htmlFor="gz-address">Delivery Address *</label>
                        <input
                          id="gz-address"
                          type="text"
                          name="address"
                          disabled={paymentConfirmed}
                          value={customer.address}
                          onChange={handleChange}
                          placeholder="Street, unit / block number"
                        />
                      </div>

                      <div className="gz-field-block">
                        <label htmlFor="gz-postal">Postal Code *</label>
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
                    </div>
                  )}
                </div>

                {/* 3. Payment (Clean Bordered Radio Cards) */}
                <div className="gz-form-section gz-form-section-last">
                  <div className="gz-section-head-row">
                    <h2>Payment</h2>
                    <span className="gz-section-meta-badge">SGD</span>
                  </div>

                  <div
                    className="gz-pay-radio-list"
                    role="radiogroup"
                    aria-label="Payment Method"
                  >
                    {/* Option 1: PayNow (QR Code — UEN 202607390D) */}
                    <div
                      className={`gz-pay-radio-card ${
                        paymentTab === "paynow" ? "is-selected" : ""
                      }`}
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={paymentTab === "paynow"}
                        disabled={paymentConfirmed}
                        className="gz-pay-radio-header"
                        onClick={() => handleSelectPaymentMethod("paynow")}
                      >
                        <span className="gz-radio-title-wrap">
                          <span className="gz-radio-circle" aria-hidden="true">
                            <span className="gz-radio-dot" />
                          </span>
                          <span className="gz-radio-label">
                            PayNow (QR Code — UEN {SHOP_UEN})
                          </span>
                        </span>
                        <span className="gz-radio-tag">PayNow</span>
                      </button>

                      {paymentTab === "paynow" && (
                        <div className="gz-pay-radio-body gz-reveal">
                          {!qrExpanded ? (
                            <div className="gz-qr-collapsed-card">
                              <p className="gz-qr-collapsed-copy">
                                Open the PayNow QR code to scan and pay{" "}
                                <strong>{payableDisplay}</strong> to UEN{" "}
                                <strong>{SHOP_UEN}</strong>.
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
                            </div>
                          ) : (
                            <div className="gz-qr-expanded-body gz-reveal">
                              <div className="gz-qr-expanded-bar">
                                <span className="gz-qr-active-pill">
                                  UEN {SHOP_UEN} • {payableDisplay}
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
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Option 2: Debit / Credit Card (via HitPay) */}
                    <div
                      className={`gz-pay-radio-card ${
                        paymentTab === "card" ? "is-selected" : ""
                      }`}
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={paymentTab === "card"}
                        disabled={paymentConfirmed}
                        className="gz-pay-radio-header"
                        onClick={() => handleSelectPaymentMethod("card")}
                      >
                        <span className="gz-radio-title-wrap">
                          <span className="gz-radio-circle" aria-hidden="true">
                            <span className="gz-radio-dot" />
                          </span>
                          <span className="gz-radio-label">
                            Debit / Credit Card (via HitPay)
                          </span>
                        </span>
                        <span className="gz-radio-tag">Visa / Mastercard</span>
                      </button>

                      {paymentTab === "card" && (
                        <div className="gz-pay-radio-body gz-reveal">
                          <p className="gz-card-pay-copy">
                            Complete card payment via our secure HitPay checkout
                            link in a new tab by entering your total of{" "}
                            <strong>{payableDisplay}</strong> in SGD.
                          </p>
                          <a
                            href={HITPAY_CARD_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={handleOpenCardLinkClick}
                            className="gz-hitpay-btn"
                          >
                            Pay via Card (HitPay) ↗
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Minimal Receipt / Proof Attachment (Required for verification) */}
                  <div className="gz-proof-minimal-row">
                    <label
                      htmlFor="gz-proof-file"
                      className="gz-proof-minimal-label"
                    >
                      Payment Receipt / Screenshot *
                    </label>
                    <input
                      ref={proofInputRef}
                      id="gz-proof-file"
                      type="file"
                      accept="image/*,.pdf"
                      required
                      onChange={handleProofChange}
                      className="gz-proof-minimal-input"
                    />
                    {proofFile && (
                      <div className="gz-proof-attached">
                        {proofFile.dataUrl && (
                          <img
                            src={proofFile.dataUrl}
                            alt="Attached payment receipt"
                            className="gz-proof-thumb"
                          />
                        )}
                        <span>Attached: {proofFile.name} ✓</span>
                      </div>
                    )}
                  </div>

                  {errorMsg && (
                    <p className="gz-error-text" role="alert">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="button"
                    className="gz-complete-order-btn"
                    onClick={handleCompleteOrder}
                  >
                    <span>
                      {isOrderVerified && invoiceData
                        ? "Send Order Details via WhatsApp"
                        : `Place Order • ${payableDisplay}`}
                    </span>
                    <span className="gz-btn-arrow">→</span>
                  </button>

                  {isOrderVerified && invoiceData && (
                    <div className="gz-invoice-ready-banner gz-reveal">
                      <div>
                        <span>Invoice Ready • {invoiceData.invoiceNo}</span>
                        <small>
                          {formatSgd(
                            invoiceData.paidAmount ?? invoiceData.total
                          )}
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
                </div>
              </div>
            </div>

            {/* Right Column: Sticky Order Summary + Official Invoice */}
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

                {!invoiceData && (
                  <p
                    className={`gz-summary-ship-note ${
                      shippingStatus.qualified ? "is-free" : ""
                    }`}
                  >
                    {shippingStatus.message}
                  </p>
                )}

                <div className="gz-summary-total-row">
                  <span>Total (SGD)</span>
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
                        ● Order Saved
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
                        : `${invoiceData.shippingLabel} — ${invoiceData.customer.address}, ${invoiceData.customer.postalCode}`}
                    </p>
                    {invoiceData.proofFileName && (
                      <p>
                        <strong>Payment Proof:</strong>{" "}
                        {invoiceData.proofFileName}
                      </p>
                    )}
                  </div>

                  <div className="gz-invoice-lines">
                    {invoiceData.items.map((it, idx) => {
                      const scentFamily = getItemScentFamily(it);
                      return (
                        <div key={idx} className="gz-invoice-line">
                          <span className="gz-invoice-item-label">
                            <span>
                              {it.name} ({it.size}) × {it.qty}
                            </span>
                            {scentFamily && (
                              <small className="gz-invoice-scent-sub">
                                {scentFamily}
                              </small>
                            )}
                          </span>
                          <strong>{formatSgd(it.lineTotal)}</strong>
                        </div>
                      );
                    })}
                    <div className="gz-invoice-line">
                      <span>{invoiceData.shippingLabel}</span>
                      <strong>
                        {formatShippingCost(invoiceData.shippingFee)}
                      </strong>
                    </div>
                  </div>

                  <div className="gz-invoice-grand">
                    <span>Order Total</span>
                    <strong>
                      {formatSgd(invoiceData.paidAmount ?? invoiceData.total)}
                    </strong>
                  </div>

                  {invoiceData.proofDataUrl && (
                    <div className="gz-invoice-proof-box">
                      <div className="gz-invoice-proof-head">
                        <span>
                          Saved Receipt ({invoiceData.proofFileName || "Image"})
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
                      Open WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={handleStartNewOrder}
                      className="gz-btn-clear-order"
                    >
                      Start New Order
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
                  Clear Saved Invoice &amp; Start New Order?
                </h3>
                <p className="gz-warn-desc">
                  This action will permanently remove your saved Official Invoice,
                  attached payment receipt, and checkout details from this page.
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
                    Yes, Clear &amp; Start New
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
