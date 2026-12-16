import crypto from "node:crypto";
import zlib from "node:zlib";
import PDFDocument from "pdfkit";

const TOKEN_SECRET_FALLBACK = "gazran-1998-stateless-token-secret";
const COUNTER_NAMESPACE = "gazran-1998-sg";
export const BASE_BOTTLES_SOLD = 3125;
const BOUTIQUE_COLLECTION_ADDRESS =
  "1 Syed Alwi Road, #03-01, Song Lin Building, Singapore 207628";

function getTokenSecret() {
  return (
    process.env.HITPAY_SALT ||
    process.env.HITPAY_API_KEY ||
    process.env.HitPayLiveAPIKey ||
    TOKEN_SECRET_FALLBACK
  );
}

export function signOrderToken(orderPayload) {
  const json = JSON.stringify(orderPayload);
  const compressed = zlib
    .deflateRawSync(Buffer.from(json, "utf8"))
    .toString("base64url");
  const sig = crypto
    .createHmac("sha256", getTokenSecret())
    .update(compressed)
    .digest("base64url");
  return `${compressed}.${sig}`;
}

export function verifyOrderToken(token) {
  if (!token || typeof token !== "string" || !token.includes(".")) {
    return null;
  }
  const [compressed, providedSig] = token.split(".");
  if (!compressed || !providedSig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getTokenSecret())
    .update(compressed)
    .digest("base64url");

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const raw = zlib
      .inflateRawSync(Buffer.from(compressed, "base64url"))
      .toString("utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function formatSgd(amount) {
  const num = Number(amount) || 0;
  return `SGD $${num.toFixed(2)}`;
}

export function formatSgdSymbol(amount) {
  const num = Number(amount) || 0;
  return `S$${num.toFixed(2)}`;
}

export function extractShortOrderId(rawOrderId) {
  const cleaned = String(rawOrderId || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "");
  const stripped = cleaned.replace(/^(INV-|RCP-)?(GZ-)?/i, "");
  return stripped || cleaned || "000000";
}

export function getReceiptMeta(order = {}) {
  const rawOrderId = String(order.orderId || "GZ-000000");
  const shortOrderId = extractShortOrderId(rawOrderId);
  const receiptNo = order.receiptNo || `RCP-GZ-${shortOrderId}`;
  const orderNumber = order.orderNumber || `GZ-${shortOrderId}`;
  const receiptFilename = `Gazran-Receipt-${shortOrderId}.pdf`;
  return {
    rawOrderId,
    shortOrderId,
    receiptNo,
    orderNumber,
    receiptFilename,
  };
}

export function formatSgtReceiptDate(inputDate) {
  const dt =
    inputDate instanceof Date
      ? inputDate
      : typeof inputDate === "number"
      ? new Date(inputDate)
      : null;

  if (dt && !Number.isNaN(dt.getTime())) {
    const formatted = new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Singapore",
    })
      .format(dt)
      .replace(/\b(AM|PM)\b/g, (m) => m.toLowerCase());
    return `${formatted} SGT`;
  }

  const str = String(inputDate || "").trim();
  if (str) {
    return /\bSGT\b/i.test(str) ? str : `${str} SGT`;
  }

  return formatSgtReceiptDate(new Date());
}

export function resolvePaymentMethodLabel(rawMethod) {
  const val = String(rawMethod || "").trim();
  if (!val) return "PayNow / Card via HitPay";

  const lower = val.toLowerCase();
  if (lower.includes("paynow")) return "PayNow via HitPay";
  if (lower.includes("apple")) return "Apple Pay via HitPay";
  if (lower.includes("google")) return "Google Pay via HitPay";
  if (lower.includes("grab")) return "GrabPay via HitPay";
  if (lower.includes("card") || lower.includes("visa") || lower.includes("master")) {
    return "Card via HitPay";
  }
  return val.toLowerCase().includes("hitpay") ? val : `${val} via HitPay`;
}

function drawLocationPin(doc, cx, cy, color = "#49523A") {
  doc.save();
  doc
    .circle(cx, cy - 3, 4.5)
    .lineWidth(1.3)
    .strokeColor(color)
    .stroke();
  doc
    .moveTo(cx - 3.6, cy - 0.4)
    .lineTo(cx, cy + 5.2)
    .lineTo(cx + 3.6, cy - 0.4)
    .fill(color);
  doc.circle(cx, cy - 3, 1.7).fill("#F6F1E8");
  doc.restore();
}

function buildItemSubtitle(item) {
  const sizeText = String(item.variant || item.size || "100ml")
    .replace(/ml/i, " ml")
    .replace(/\s+/g, " ")
    .trim();
  const baseParts = ["Extrait de Parfum"];
  if (item.scentFamily) baseParts.push(item.scentFamily);
  if (sizeText) baseParts.push(sizeText);
  return baseParts.join(" · ");
}

export function buildInvoicePdfBuffer(order) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 34 });
    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", (err) => reject(err));

    const { receiptNo, orderNumber } = getReceiptMeta(order);
    const paymentDate = formatSgtReceiptDate(order.dateStr);
    const paymentMethod = resolvePaymentMethodLabel(order.paymentMethod);
    const paymentRef = order.paymentId || order.paymentReference || orderNumber;
    const isPickup = order.fulfillmentMode === "pickup";

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const cardMargin = 28;
    const cardX = cardMargin;
    const cardY = 26;
    const cardW = pageWidth - cardMargin * 2;
    const cardH = pageHeight - 52;
    const innerPad = 32;
    const leftX = cardX + innerPad;
    const rightX = cardX + cardW - innerPad;
    const contentW = rightX - leftX;

    // Soft Warm Outer Background + Ivory Receipt Card
    doc.rect(0, 0, pageWidth, pageHeight).fill("#F2ECE2");
    doc
      .roundedRect(cardX, cardY, cardW, cardH, 10)
      .fillAndStroke("#FCF9F3", "#D8C8AE");

    let y = cardY + 26;

    // 1. Centered Brand Header: GAZRAN / 1998
    doc
      .fillColor("#2B2118")
      .font("Times-Bold")
      .fontSize(22)
      .text("G A Z R A N", leftX, y, { align: "center", width: contentW });
    y += 25;

    doc
      .fillColor("#7C684C")
      .font("Helvetica")
      .fontSize(9)
      .text("1 9 9 8", leftX, y, { align: "center", width: contentW });
    y += 18;

    doc
      .moveTo(leftX, y)
      .lineTo(rightX, y)
      .lineWidth(0.75)
      .strokeColor("#E2D5BE")
      .stroke();
    y += 18;

    // 2. Title Row ("PURCHASE RECEIPT" left + green "PAID" pill right)
    doc
      .fillColor("#49523A")
      .font("Helvetica-Bold")
      .fontSize(10.5)
      .text("P U R C H A S E   R E C E I P T", leftX, y + 3, {
        width: contentW - 95,
      });

    const badgeW = 72;
    const badgeH = 21;
    const badgeX = rightX - badgeW;
    doc
      .roundedRect(badgeX, y, badgeW, badgeH, 10.5)
      .fillAndStroke("#E4F1E6", "#8DBA93");
    doc
      .fillColor("#235D31")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text("✓  PAID", badgeX, y + 6, { width: badgeW, align: "center" });

    y += 26;

    doc
      .fillColor("#2B2118")
      .font("Times-Italic")
      .fontSize(19)
      .text("Thank you for your order.", leftX, y, { width: contentW });
    y += 24;

    doc
      .fillColor("#5E4F41")
      .font("Helvetica")
      .fontSize(9.5)
      .text("Your payment has been received successfully.", leftX, y, {
        width: contentW,
      });
    y += 20;

    doc
      .moveTo(leftX, y)
      .lineTo(rightX, y)
      .lineWidth(0.75)
      .strokeColor("#E2D5BE")
      .stroke();
    y += 16;

    // 3. Two-Column Order & Payment Metadata Grid
    const colGap = 24;
    const colW = (contentW - colGap) / 2;
    const col2X = leftX + colW + colGap;

    // Row 1 Labels
    doc.fillColor("#8A7659").font("Helvetica-Bold").fontSize(7.5);
    doc.text("RECEIPT NO.", leftX, y, { width: colW });
    doc.text("PAYMENT DATE", col2X, y, { width: colW });
    y += 11;

    // Row 1 Values
    doc.fillColor("#2B2118").font("Helvetica-Bold").fontSize(10);
    doc.text(receiptNo, leftX, y, { width: colW });
    doc.text(paymentDate, col2X, y, { width: colW });
    y += 18;

    // Row 2 Labels
    doc.fillColor("#8A7659").font("Helvetica-Bold").fontSize(7.5);
    doc.text("ORDER NO.", leftX, y, { width: colW });
    doc.text("PAYMENT METHOD", col2X, y, { width: colW });
    y += 11;

    // Row 2 Values
    doc.fillColor("#2B2118").font("Helvetica-Bold").fontSize(10);
    doc.text(orderNumber, leftX, y, { width: colW });
    doc.text(paymentMethod, col2X, y, { width: colW });
    y += 18;

    // Payment Reference Line
    doc
      .fillColor("#6D5D4E")
      .font("Helvetica")
      .fontSize(8.5)
      .text(`Payment reference: ${paymentRef}`, leftX, y, { width: contentW });
    y += 16;

    doc
      .moveTo(leftX, y)
      .lineTo(rightX, y)
      .lineWidth(0.75)
      .strokeColor("#E2D5BE")
      .stroke();
    y += 14;

    // 4. Customer Block
    doc
      .fillColor("#8A7659")
      .font("Helvetica-Bold")
      .fontSize(7.5)
      .text("CUSTOMER", leftX, y, { width: contentW });
    y += 11;

    if (order.name) {
      doc
        .fillColor("#2B2118")
        .font("Helvetica-Bold")
        .fontSize(10.5)
        .text(order.name, leftX, y, { width: contentW });
      y += 14;
    }

    const contactParts = [order.customerEmail, order.phone].filter(Boolean);
    if (contactParts.length > 0) {
      doc
        .fillColor("#5E4F41")
        .font("Helvetica")
        .fontSize(9.5)
        .text(contactParts.join("  •  "), leftX, y, { width: contentW });
      y += 16;
    }

    y += 6;

    // 5. Line Items Table (ITEM | QTY | UNIT PRICE | AMOUNT)
    const itemColW = contentW - 210;
    const qtyColX = leftX + itemColW + 6;
    const qtyColW = 36;
    const unitColX = qtyColX + qtyColW + 6;
    const unitColW = 74;
    const amtColX = unitColX + unitColW + 6;
    const amtColW = rightX - amtColX;

    doc.rect(leftX, y, contentW, 22).fill("#EFE7D8");
    doc.fillColor("#5E4F41").font("Helvetica-Bold").fontSize(7.5);
    doc.text("ITEM", leftX + 8, y + 7, { width: itemColW });
    doc.text("QTY", qtyColX, y + 7, { width: qtyColW, align: "center" });
    doc.text("UNIT PRICE", unitColX, y + 7, { width: unitColW, align: "right" });
    doc.text("AMOUNT", amtColX, y + 7, { width: amtColW - 6, align: "right" });
    y += 28;

    const items = Array.isArray(order.items) ? order.items : [];
    items.forEach((item) => {
      const qty = Number(item.quantity) || 1;
      const unitPrice =
        item.price !== undefined
          ? Number(item.price) || 0
          : (Number(item.lineTotal) || 0) / qty;
      const lineTotal =
        item.lineTotal !== undefined ? Number(item.lineTotal) : unitPrice * qty;

      const rowStartY = y;
      doc
        .fillColor("#2B2118")
        .font("Helvetica-Bold")
        .fontSize(10)
        .text(item.name || "Gazran 1998 Fragrance", leftX + 8, rowStartY, {
          width: itemColW - 8,
        });
      const afterTitleY = doc.y;

      doc
        .fillColor("#6D5D4E")
        .font("Helvetica")
        .fontSize(8.2)
        .text(buildItemSubtitle(item), leftX + 8, afterTitleY + 1, {
          width: itemColW - 8,
        });
      const rowBottomY = doc.y;

      doc.fillColor("#2B2118").font("Helvetica").fontSize(9.5);
      doc.text(String(qty), qtyColX, rowStartY + 1, {
        width: qtyColW,
        align: "center",
      });
      doc.text(formatSgdSymbol(unitPrice), unitColX, rowStartY + 1, {
        width: unitColW,
        align: "right",
      });
      doc
        .font("Helvetica-Bold")
        .text(formatSgdSymbol(lineTotal), amtColX, rowStartY + 1, {
          width: amtColW - 6,
          align: "right",
        });

      y = Math.max(rowBottomY, rowStartY + 20) + 8;
      doc
        .moveTo(leftX, y)
        .lineTo(rightX, y)
        .lineWidth(0.5)
        .strokeColor("#E7DCC8")
        .stroke();
      y += 8;
    });

    y += 4;

    // 6. Summary Breakdown Rows
    const drawSummaryRow = (label, value, accentColor = "#2B2118", bold = false) => {
      doc
        .fillColor(bold ? "#2B2118" : "#5E4F41")
        .font(bold ? "Helvetica-Bold" : "Helvetica")
        .fontSize(9.5)
        .text(label, leftX + 6, y, { width: contentW - 130 });
      doc
        .fillColor(accentColor)
        .font(bold ? "Helvetica-Bold" : "Helvetica")
        .fontSize(9.5)
        .text(value, rightX - 120, y, { width: 114, align: "right" });
      y += 16;
    };

    drawSummaryRow("Subtotal", formatSgdSymbol(order.subtotal));

    const discountAmount = Number(order.discountAmount) || 0;
    const baseTotal =
      order.baseTotal !== undefined
        ? Number(order.baseTotal)
        : (Number(order.subtotal) || 0) + (Number(order.deliveryFee) || 0);
    if (discountAmount > 0 || order.promoCode) {
      const code = order.promoCode || "GAZRAN10";
      const pct =
        baseTotal > 0 ? Math.round((discountAmount / baseTotal) * 100) || 10 : 10;
      drawSummaryRow(
        `Discount · ${code} (${pct}%)`,
        `-${formatSgdSymbol(discountAmount)}`,
        "#3D4334"
      );
    }

    const feeValue =
      Number(order.deliveryFee) === 0
        ? "Free"
        : formatSgdSymbol(order.deliveryFee);
    drawSummaryRow(
      isPickup ? "Showroom collection" : "Singapore delivery",
      feeValue,
      Number(order.deliveryFee) === 0 ? "#3D4334" : "#2B2118"
    );

    y += 4;

    // 7. Highlighted TOTAL PAID Box
    const finalPayable =
      order.finalTotal !== undefined
        ? Number(order.finalTotal)
        : Number(order.total) || 0;

    doc
      .roundedRect(leftX, y, contentW, 34, 6)
      .fillAndStroke("#EFE5D4", "#B4935B");

    doc
      .fillColor("#3D4334")
      .font("Helvetica-Bold")
      .fontSize(9.5)
      .text("T O T A L   P A I D", leftX + 14, y + 12, { width: 160 });

    doc
      .fillColor("#2B2118")
      .font("Times-Bold")
      .fontSize(17)
      .text(formatSgdSymbol(finalPayable), rightX - 180, y + 8, {
        width: 166,
        align: "right",
      });

    y += 40;

    doc
      .fillColor("#7C684C")
      .font("Helvetica")
      .fontSize(8)
      .text("All amounts in SGD.", leftX, y, { align: "right", width: contentW });
    y += 18;

    // 8. Fulfillment Highlighted Box (Showroom Collection / Singapore Delivery)
    const fulfillmentBoxHeading = isPickup
      ? "SHOWROOM COLLECTION"
      : "SINGAPORE DELIVERY";
    const fulfillmentLineOne = isPickup
      ? BOUTIQUE_COLLECTION_ADDRESS
      : `${order.address || ""}${order.apartment ? `, ${order.apartment}` : ""}`;
    const fulfillmentLineTwo = isPickup
      ? "We will notify you by email and phone once your order is ready for collection."
      : "Our Singapore courier team will contact you once your parcel is out for delivery.";

    const boxH = 56;
    doc
      .roundedRect(leftX, y, contentW, boxH, 6)
      .fillAndStroke("#F6F1E8", "#D8C7AE");

    drawLocationPin(doc, leftX + 18, y + 19, "#49523A");

    doc
      .fillColor("#49523A")
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .text(fulfillmentBoxHeading, leftX + 32, y + 11, { width: contentW - 44 });

    doc
      .fillColor("#2B2118")
      .font("Helvetica-Bold")
      .fontSize(9)
      .text(fulfillmentLineOne, leftX + 32, y + 23, { width: contentW - 44 });

    doc
      .fillColor("#6D5D4E")
      .font("Helvetica")
      .fontSize(8)
      .text(fulfillmentLineTwo, leftX + 32, y + 36, { width: contentW - 44 });

    // 9. Legal & Brand Footer anchored near bottom of card
    const footerY = Math.max(y + boxH + 18, cardY + cardH - 64);
    doc
      .moveTo(leftX, footerY - 8)
      .lineTo(rightX, footerY - 8)
      .lineWidth(0.75)
      .strokeColor("#E2D5BE")
      .stroke();

    doc
      .fillColor("#2B2118")
      .font("Times-Italic")
      .fontSize(12.5)
      .text("Thank you for choosing Gazran.", leftX, footerY, {
        align: "center",
        width: contentW,
      });

    doc
      .fillColor("#5E4F41")
      .font("Helvetica")
      .fontSize(8.5)
      .text("Gazran Global Pte Ltd • UEN: 202607390D", leftX, footerY + 18, {
        align: "center",
        width: contentW,
      });

    doc
      .fillColor("#7C684C")
      .font("Helvetica")
      .fontSize(8.5)
      .text("www.gazranfragrances.com", leftX, footerY + 31, {
        align: "center",
        width: contentW,
      });

    doc.end();
  });
}

export async function acquireWebhookLock(uniqueKey) {
  const safeKey = String(uniqueKey || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 50);

  if (!safeKey) return true;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 2500);

  try {
    const res = await fetch(
      `https://api.counterapi.dev/v1/${COUNTER_NAMESPACE}/wh-lock-${safeKey}/up`,
      { signal: controller.signal }
    );
    if (!res.ok) return true;
    const data = await res.json();
    return Number(data?.count) <= 1;
  } catch {
    return true;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchLiveBottlesCountServer() {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetch(
      `https://api.counterapi.dev/v1/${COUNTER_NAMESPACE}/bottles-sold`,
      { signal: controller.signal }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const count = Math.max(0, Math.floor(Number(data?.count) || 0));
    return { count, totalSold: BASE_BOTTLES_SOLD + count };
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function incrementBottlesCounterServer(totalBottles) {
  const qty = Math.max(1, Math.floor(Number(totalBottles) || 1));
  let latestCount = null;

  for (let i = 0; i < qty; i += 1) {
    let attempt = 0;
    while (attempt < 3) {
      attempt += 1;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3500);
      try {
        const res = await fetch(
          `https://api.counterapi.dev/v1/${COUNTER_NAMESPACE}/bottles-sold/up`,
          { signal: controller.signal }
        );
        clearTimeout(timeoutId);
        if (res.ok) {
          const data = await res.json();
          const parsed = Number(data?.count);
          if (Number.isFinite(parsed) && parsed >= 0) {
            latestCount = Math.floor(parsed);
          }
          break;
        }
      } catch {
        clearTimeout(timeoutId);
      }
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, 120 * attempt));
      }
    }
  }

  if (latestCount === null) {
    const current = await fetchLiveBottlesCountServer();
    latestCount = current ? current.count : 0;
  }

  return {
    count: latestCount,
    totalSold: BASE_BOTTLES_SOLD + latestCount,
  };
}

export async function recordBottleSaleOnce(rawOrderId, totalBottles = 1) {
  const { orderNumber } = getReceiptMeta({ orderId: rawOrderId });
  const lockAcquired = await acquireWebhookLock(`bottles-${orderNumber}`);

  if (!lockAcquired) {
    const current = await fetchLiveBottlesCountServer();
    return {
      recorded: false,
      duplicate: true,
      orderNumber,
      count: current ? current.count : null,
      totalSold: current ? current.totalSold : null,
    };
  }

  const updated = await incrementBottlesCounterServer(totalBottles);
  return {
    recorded: true,
    duplicate: false,
    orderNumber,
    count: updated.count,
    totalSold: updated.totalSold,
  };
}
