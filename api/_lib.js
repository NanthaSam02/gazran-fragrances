import crypto from "node:crypto";
import zlib from "node:zlib";
import PDFDocument from "pdfkit";

const TOKEN_SECRET_FALLBACK = "gazran-1998-stateless-token-secret";
const COUNTER_NAMESPACE = "gazran-1998-sg";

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
  const compressed = zlib.deflateRawSync(Buffer.from(json, "utf8")).toString("base64url");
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
    const raw = zlib.inflateRawSync(Buffer.from(compressed, "base64url")).toString("utf8");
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

export function buildInvoicePdfBuffer(order) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 45 });
    const chunks = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", (err) => reject(err));

    const pageWidth = doc.page.width;
    const margin = 45;
    const contentWidth = pageWidth - margin * 2;
    const rightX = pageWidth - margin;

    // Luxury Espresso Header Banner
    doc.rect(0, 0, pageWidth, 102).fill("#2B2118");

    doc
      .fillColor("#F7F2EA")
      .font("Helvetica-Bold")
      .fontSize(22)
      .text("GAZRAN 1998", margin, 28);

    doc
      .fillColor("#EDE3D2")
      .font("Helvetica")
      .fontSize(10)
      .text("Gazran Global Pte Ltd • UEN: 202607390D", margin, 56);

    doc
      .fillColor("#B4935B")
      .font("Helvetica-Bold")
      .fontSize(13)
      .text("OFFICIAL INVOICE", margin, 30, { align: "right", width: contentWidth });

    doc
      .fillColor("#F7F2EA")
      .font("Helvetica")
      .fontSize(10)
      .text(`Invoice / Order: ${order.orderId}`, margin, 50, {
        align: "right",
        width: contentWidth,
      })
      .text(`Date: ${order.dateStr || new Date().toUTCString()}`, margin, 65, {
        align: "right",
        width: contentWidth,
      });

    doc.moveTo(0, 102).lineTo(pageWidth, 102).lineWidth(2).strokeColor("#B4935B").stroke();

    let y = 124;

    // Status Pill
    doc.roundedRect(margin, y, contentWidth, 28, 4).fillAndStroke("#F7F2EA", "#B6A389");
    doc
      .fillColor("#3D4334")
      .font("Helvetica-Bold")
      .fontSize(10)
      .text(
        `Payment Status: Paid via HitPay${order.paymentId ? ` (${order.paymentId})` : ""}`,
        margin + 12,
        y + 9
      );
    y += 46;

    // Customer & Fulfillment Details
    doc
      .fillColor("#2B2118")
      .font("Helvetica-Bold")
      .fontSize(11)
      .text("CUSTOMER & FULFILLMENT DETAILS", margin, y);
    y += 16;
    doc.moveTo(margin, y).lineTo(rightX, y).lineWidth(0.8).strokeColor("#B4935B").stroke();
    y += 12;

    const isPickup = order.fulfillmentMode === "pickup";
    const fulfillmentText = isPickup
      ? "Boutique Pickup (Free) — 1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628"
      : `Singapore Delivery — ${order.address || ""}${
          order.apartment ? `, ${order.apartment}` : ""
        }`;

    const metaLines = [
      order.name ? `Customer Name: ${order.name}` : null,
      order.customerEmail ? `Email: ${order.customerEmail}` : null,
      order.phone ? `Phone: ${order.phone}` : null,
      `Fulfillment Mode: ${fulfillmentText}`,
    ].filter(Boolean);

    doc.font("Helvetica").fontSize(10.5).fillColor("#2B2118");
    metaLines.forEach((line) => {
      doc.text(line, margin, y, { width: contentWidth });
      y = doc.y + 4;
    });

    y += 14;

    // Items Table Header
    doc.rect(margin, y, contentWidth, 24).fill("#EDE3D2");
    doc
      .fillColor("#2B2118")
      .font("Helvetica-Bold")
      .fontSize(9.5)
      .text("FRAGRANCE & SCENT FAMILY", margin + 8, y + 7, { width: 320 })
      .text("QTY", margin + 335, y + 7, { width: 50, align: "right" })
      .text("AMOUNT", margin + 395, y + 7, { width: contentWidth - 403, align: "right" });
    y += 32;

    doc.font("Helvetica").fontSize(10);
    (order.items || []).forEach((item) => {
      const qty = Number(item.quantity) || 1;
      const lineTotal =
        item.lineTotal !== undefined
          ? Number(item.lineTotal)
          : (Number(item.price) || 0) * qty;
      const scentSuffix = item.scentFamily ? ` — ${item.scentFamily}` : "";
      const sizeText = item.variant || item.size || "100ml";
      const label = `${item.name}${scentSuffix} (${sizeText})`;

      if (y > doc.page.height - 120) {
        doc.addPage();
        y = 50;
      }

      const startY = y;
      doc.fillColor("#2B2118").text(label, margin + 8, startY, { width: 320 });
      const textBottom = doc.y;

      doc.text(String(qty), margin + 335, startY, { width: 50, align: "right" });
      doc.text(formatSgd(lineTotal), margin + 395, startY, {
        width: contentWidth - 403,
        align: "right",
      });

      y = Math.max(textBottom, startY + 14) + 6;
      doc
        .moveTo(margin, y)
        .lineTo(rightX, y)
        .lineWidth(0.5)
        .strokeColor("#EDE3D2")
        .stroke();
      y += 8;
    });

    y += 10;
    const summaryLabelX = rightX - 180;

    doc
      .font("Helvetica")
      .fontSize(10.5)
      .fillColor("#2B2118")
      .text("Subtotal:", summaryLabelX, y, { width: 90 })
      .text(formatSgd(order.subtotal), summaryLabelX + 90, y, {
        width: 90,
        align: "right",
      });
    y += 18;

    const feeText =
      Number(order.deliveryFee) === 0 ? "Free" : formatSgd(order.deliveryFee);
    doc
      .text(isPickup ? "Pickup Fee:" : "Delivery Fee:", summaryLabelX, y, {
        width: 90,
      })
      .text(feeText, summaryLabelX + 90, y, { width: 90, align: "right" });
    y += 18;

    const discountAmount = Number(order.discountAmount) || 0;
    if (discountAmount > 0 || order.promoCode) {
      const promoLabel = order.promoCode
        ? `Promo (${order.promoCode}):`
        : "Promo (10% OFF):";
      doc
        .fillColor("#3D4334")
        .text(promoLabel, summaryLabelX, y, { width: 105 })
        .text(`-${formatSgd(discountAmount)}`, summaryLabelX + 90, y, {
          width: 90,
          align: "right",
        });
      doc.fillColor("#2B2118");
      y += 20;
    } else {
      y += 4;
    }

    const finalPayable =
      order.finalTotal !== undefined ? Number(order.finalTotal) : Number(order.total);

    doc
      .roundedRect(summaryLabelX - 10, y - 6, 190, 28, 4)
      .fillAndStroke("#F7F2EA", "#B4935B");

    doc
      .font("Helvetica-Bold")
      .fontSize(11.5)
      .fillColor("#3D4334")
      .text("Total Paid:", summaryLabelX, y + 2, { width: 90 })
      .text(formatSgd(finalPayable), summaryLabelX + 90, y + 2, {
        width: 90,
        align: "right",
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

export async function incrementBottlesCounterServer(totalBottles) {
  const qty = Math.max(1, Math.floor(Number(totalBottles) || 1));
  await Promise.all(
    Array.from({ length: qty }, () =>
      fetch(`https://api.counterapi.dev/v1/${COUNTER_NAMESPACE}/bottles-sold/up`)
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null)
    )
  );
}
