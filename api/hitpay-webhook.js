import crypto from "node:crypto";
import nodemailer from "nodemailer";
import {
  verifyOrderToken,
  buildInvoicePdfBuffer,
  acquireWebhookLock,
  recordBottleSaleOnce,
  getReceiptMeta,
  formatSgdSymbol,
  formatSgtReceiptDate,
  resolvePaymentMethodLabel,
} from "./_lib.js";

const BOUTIQUE_COLLECTION_ADDRESS =
  "1 Syed Alwi Road, #03-01, Song Lin Building, Singapore 207628";

export const config = {
  api: {
    bodyParser: false,
  },
};

const processedOrdersInMemory = new Set();

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    if (typeof req.body === "string") {
      resolve(req.body);
      return;
    }
    if (Buffer.isBuffer(req.body)) {
      resolve(req.body.toString("utf8"));
      return;
    }

    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", (err) => reject(err));
  });
}

function parseWebhookBody(rawBody, contentType = "", preParsedBody = null) {
  if (rawBody) {
    if (contentType.includes("application/json") || rawBody.trim().startsWith("{")) {
      try {
        return JSON.parse(rawBody);
      } catch {
        // Fall through to URLSearchParams
      }
    }
    const params = new URLSearchParams(rawBody);
    const obj = {};
    for (const [k, v] of params.entries()) {
      obj[k] = v;
    }
    if (Object.keys(obj).length > 0) return obj;
  }

  return preParsedBody && typeof preParsedBody === "object" ? preParsedBody : {};
}

function verifyHitpaySignature(rawBody, payload, headers, salt) {
  if (!salt) return false;

  const headerSig =
    headers["hitpay-signature"] || headers["x-hitpay-signature"] || "";
  if (headerSig && rawBody) {
    const computedHeader = crypto
      .createHmac("sha256", salt)
      .update(rawBody, "utf8")
      .digest("hex");

    const a = Buffer.from(String(headerSig).trim(), "utf8");
    const b = Buffer.from(computedHeader, "utf8");
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return true;
    }
  }

  if (payload && typeof payload.hmac === "string") {
    const hmacSource = Object.keys(payload)
      .filter((key) => key !== "hmac")
      .sort()
      .map((key) => `${key}${payload[key] ?? ""}`)
      .join("");

    const computedPayloadHmac = crypto
      .createHmac("sha256", salt)
      .update(hmacSource, "utf8")
      .digest("hex");

    const a = Buffer.from(payload.hmac.trim(), "utf8");
    const b = Buffer.from(computedPayloadHmac, "utf8");
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      return true;
    }
  }

  return false;
}

function createSmtpTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function buildCustomerConfirmationHtml({
  customerName,
  orderNumber,
  items,
  subtotal,
  discountAmount,
  discountPercent,
  promoCode,
  fulfillmentLabel,
  fulfillmentValue,
  isPickup,
  deliveryAddress,
  finalPayable,
  customerEmail,
  phone,
  receiptFilename,
  paymentRef,
}) {
  const itemRowsHtml = items
    .map((it) => {
      const qty = Number(it.quantity) || 1;
      const unitPrice =
        it.price !== undefined
          ? Number(it.price) || 0
          : (Number(it.lineTotal) || 0) / qty;
      const lineTotal =
        it.lineTotal !== undefined ? Number(it.lineTotal) : unitPrice * qty;
      const sizeText = String(it.variant || it.size || "100ml")
        .replace(/ml/i, " ml")
        .replace(/\s+/g, " ")
        .trim();
      const subtitle = [
        "Extrait de Parfum",
        it.scentFamily || "",
        sizeText,
      ]
        .filter(Boolean)
        .join(" · ");

      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #EAE0CF;">
            <div style="font-weight:700;color:#2B2118;font-size:14px;">${escapeHtml(
              it.name
            )}</div>
            <div style="font-size:12px;color:#6D5D4E;margin-top:2px;">${escapeHtml(
              subtitle
            )}</div>
            <div style="font-size:12px;color:#6D5D4E;margin-top:2px;">Qty: ${qty} × ${escapeHtml(
        formatSgdSymbol(unitPrice)
      )}</div>
          </td>
          <td align="right" valign="top" style="padding:10px 0;border-bottom:1px solid #EAE0CF;font-weight:700;color:#2B2118;font-size:14px;white-space:nowrap;">
            ${escapeHtml(formatSgdSymbol(lineTotal))}
          </td>
        </tr>
      `;
    })
    .join("");

  const discountRowHtml =
    discountAmount > 0 || promoCode
      ? `
      <tr>
        <td style="padding:4px 0;color:#3D4334;font-size:13px;">Discount · ${escapeHtml(
          promoCode || "GAZRAN10"
        )} (${discountPercent}%)</td>
        <td align="right" style="padding:4px 0;color:#3D4334;font-weight:700;font-size:13px;">-${escapeHtml(
          formatSgdSymbol(discountAmount)
        )}</td>
      </tr>
    `
      : "";

  const addressBlockTitle = isPickup ? "Collection" : "Delivery address";
  const addressBlockText = isPickup
    ? BOUTIQUE_COLLECTION_ADDRESS
    : deliveryAddress || "Singapore";

  return `
  <div style="margin:0;padding:28px 16px;background-color:#F2ECE2;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#2B2118;">
    <div style="max-width:580px;margin:0 auto;background-color:#FCF9F3;border:1px solid #D8C8AE;border-radius:12px;padding:32px 28px;">
      <div style="text-align:center;padding-bottom:16px;border-bottom:1px solid #E2D5BE;margin-bottom:20px;">
        <div style="font-family:Georgia,serif;font-size:22px;font-weight:700;letter-spacing:0.28em;color:#2B2118;">GAZRAN</div>
        <div style="font-size:10px;letter-spacing:0.34em;color:#7C684C;margin-top:4px;">1998</div>
      </div>

      <p style="margin:0 0 12px;font-size:15px;color:#2B2118;">Hi ${escapeHtml(
        customerName
      )},</p>
      <p style="margin:0 0 16px;font-size:14.5px;line-height:1.55;color:#4B3E32;">
        Thank you for your order. Your payment has been received.
      </p>

      <div style="display:inline-block;padding:6px 14px;border-radius:999px;background:#E4F1E6;border:1px solid #8DBA93;color:#235D31;font-size:12px;font-weight:700;letter-spacing:0.06em;margin-bottom:22px;">
        Order: ${escapeHtml(orderNumber)} · PAID
      </div>

      <h3 style="margin:0 0 8px;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#8A7659;">Your order</h3>
      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:1px solid #E2D5BE;">
        ${itemRowsHtml}
      </table>

      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-top:10px;">
        <tr>
          <td style="padding:4px 0;color:#5E4F41;font-size:13px;">Subtotal</td>
          <td align="right" style="padding:4px 0;color:#2B2118;font-size:13px;">${escapeHtml(
            formatSgdSymbol(subtotal)
          )}</td>
        </tr>
        ${discountRowHtml}
        <tr>
          <td style="padding:4px 0;color:#5E4F41;font-size:13px;">${escapeHtml(
            fulfillmentLabel
          )}</td>
          <td align="right" style="padding:4px 0;color:#2B2118;font-size:13px;">${escapeHtml(
            fulfillmentValue
          )}</td>
        </tr>
        <tr>
          <td style="padding:12px 0 4px;border-top:1.5px solid #B4935B;font-weight:700;font-size:15px;color:#2B2118;">Total paid</td>
          <td align="right" style="padding:12px 0 4px;border-top:1.5px solid #B4935B;font-weight:700;font-size:18px;color:#2B2118;">${escapeHtml(
            formatSgdSymbol(finalPayable)
          )}</td>
        </tr>
      </table>

      <div style="margin-top:20px;padding:14px 16px;background:#F6F1E8;border:1px solid #D8C7AE;border-radius:8px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#49523A;margin-bottom:4px;">${escapeHtml(
          addressBlockTitle
        )}</div>
        <div style="font-size:13.5px;font-weight:600;color:#2B2118;line-height:1.5;">${escapeHtml(
          addressBlockText
        )}</div>
      </div>

      <div style="margin-top:18px;padding-top:16px;border-top:1px solid #E2D5BE;">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8A7659;margin-bottom:6px;">Your details</div>
        <div style="font-size:13px;line-height:1.65;color:#2B2118;">
          Name: ${escapeHtml(customerName)}<br />
          Email: ${escapeHtml(customerEmail || "Not provided")}<br />
          Phone: ${escapeHtml(phone || "Not provided")}
        </div>
      </div>

      <div style="margin-top:16px;padding:12px 14px;background:#EFE7D8;border-radius:8px;font-size:13px;color:#2B2118;">
        <strong>Your purchase receipt is attached:</strong><br />
        ${escapeHtml(receiptFilename)}
      </div>

      <div style="margin-top:14px;font-size:12px;color:#6D5D4E;line-height:1.5;">
        Payment reference · HitPay<br />
        ${escapeHtml(paymentRef)}
      </div>

      <div style="margin-top:22px;padding-top:14px;border-top:1px solid #E2D5BE;text-align:center;font-size:12px;color:#6D5D4E;line-height:1.6;">
        <strong style="color:#2B2118;">Gazran Global Pte Ltd</strong><br />
        UEN: 202607390D
      </div>
    </div>
  </div>
  `;
}

export function buildReceiptEmails(resolvedOrder) {
  const { orderNumber, receiptFilename } = getReceiptMeta(resolvedOrder);
  const ownerEmail = process.env.OWNER_EMAIL || "admin@gazranfragrances.com";
  const customerEmail = resolvedOrder.customerEmail;
  const customerName = resolvedOrder.name?.trim() || "Valued Guest";
  const isPickup = resolvedOrder.fulfillmentMode === "pickup";
  const deliveryAddress = `${resolvedOrder.address || ""}${
    resolvedOrder.apartment ? `, ${resolvedOrder.apartment}` : ""
  }`;

  const items = Array.isArray(resolvedOrder.items) ? resolvedOrder.items : [];
  const itemLinesText = items
    .map((it) => {
      const qty = Number(it.quantity) || 1;
      const unitPrice =
        it.price !== undefined
          ? Number(it.price) || 0
          : (Number(it.lineTotal) || 0) / qty;
      const lineTotal =
        it.lineTotal !== undefined ? Number(it.lineTotal) : unitPrice * qty;
      const sizeText = String(it.variant || it.size || "100ml")
        .replace(/ml/i, " ml")
        .replace(/\s+/g, " ")
        .trim();
      const details = ["Extrait de Parfum", it.scentFamily || "", sizeText]
        .filter(Boolean)
        .join(" · ");
      return `• ${it.name} (${details}) × ${qty} @ ${formatSgdSymbol(
        unitPrice
      )} = ${formatSgdSymbol(lineTotal)}`;
    })
    .join("\n");

  const discountAmount = Number(resolvedOrder.discountAmount) || 0;
  const baseTotal =
    resolvedOrder.baseTotal !== undefined
      ? Number(resolvedOrder.baseTotal)
      : (Number(resolvedOrder.subtotal) || 0) +
        (Number(resolvedOrder.deliveryFee) || 0);
  const discountPercent =
    discountAmount > 0 && baseTotal > 0
      ? Math.round((discountAmount / baseTotal) * 100) || 10
      : 10;

  const finalPayable =
    resolvedOrder.finalTotal !== undefined
      ? Number(resolvedOrder.finalTotal)
      : Number(resolvedOrder.total) || 0;

  const fulfillmentLabel = isPickup ? "Boutique pickup" : "Singapore delivery";
  const fulfillmentValue =
    Number(resolvedOrder.deliveryFee) === 0
      ? "Free"
      : formatSgdSymbol(resolvedOrder.deliveryFee);
  const paymentRef = resolvedOrder.paymentId || orderNumber;
  const paymentMethod = resolvePaymentMethodLabel(resolvedOrder.paymentMethod);

  const customerEmailText = [
    `Hi ${customerName},`,
    ``,
    `Thank you for your order. Your payment has been received.`,
    ``,
    `Order: ${orderNumber} · PAID`,
    ``,
    `Your order`,
    itemLinesText,
    `Subtotal: ${formatSgdSymbol(resolvedOrder.subtotal)}`,
    discountAmount > 0 || resolvedOrder.promoCode
      ? `Discount · ${
          resolvedOrder.promoCode || "GAZRAN10"
        } (${discountPercent}%): -${formatSgdSymbol(discountAmount)}`
      : null,
    `${fulfillmentLabel}: ${fulfillmentValue}`,
    `Total paid: ${formatSgdSymbol(finalPayable)}`,
    ``,
    isPickup ? `Collection` : `Delivery address`,
    isPickup ? BOUTIQUE_COLLECTION_ADDRESS : deliveryAddress || "Singapore",
    ``,
    `Your details`,
    `Name: ${customerName}`,
    `Email: ${customerEmail || "Not provided"}`,
    `Phone: ${resolvedOrder.phone || "Not provided"}`,
    ``,
    `Your purchase receipt is attached:`,
    receiptFilename,
    ``,
    `Payment reference · HitPay`,
    paymentRef,
    ``,
    `Gazran Global Pte Ltd`,
    `UEN: 202607390D`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const customerEmailHtml = buildCustomerConfirmationHtml({
    customerName,
    orderNumber,
    items,
    subtotal: resolvedOrder.subtotal,
    discountAmount,
    discountPercent,
    promoCode: resolvedOrder.promoCode,
    fulfillmentLabel,
    fulfillmentValue,
    isPickup,
    deliveryAddress,
    finalPayable,
    customerEmail,
    phone: resolvedOrder.phone,
    receiptFilename,
    paymentRef,
  });

  const ownerText = [
    `New Paid Order Received`,
    ``,
    `Order: ${orderNumber} · PAID`,
    `Payment method: ${paymentMethod}`,
    `Payment reference · HitPay: ${paymentRef}`,
    ``,
    `Customer`,
    `Name: ${customerName}`,
    `Email: ${customerEmail || "Not provided"}`,
    `Phone: ${resolvedOrder.phone || "Not provided"}`,
    `Fulfillment: ${
      isPickup
        ? `Boutique pickup (${BOUTIQUE_COLLECTION_ADDRESS})`
        : `Singapore delivery (${deliveryAddress})`
    }`,
    ``,
    `Items`,
    itemLinesText,
    `Subtotal: ${formatSgdSymbol(resolvedOrder.subtotal)}`,
    discountAmount > 0 || resolvedOrder.promoCode
      ? `Discount · ${
          resolvedOrder.promoCode || "GAZRAN10"
        } (${discountPercent}%): -${formatSgdSymbol(discountAmount)}`
      : null,
    `${fulfillmentLabel}: ${fulfillmentValue}`,
    `Total paid: ${formatSgdSymbol(finalPayable)}`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  return {
    ownerEmail,
    customerEmail,
    orderNumber,
    receiptFilename,
    finalPayable,
    customerEmailText,
    customerEmailHtml,
    ownerText,
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const salt = process.env.HITPAY_SALT;
    const rawBody = await readRawBody(req);
    const contentType = String(req.headers["content-type"] || "");
    const payload = parseWebhookBody(rawBody, contentType, req.body);

    if (!verifyHitpaySignature(rawBody, payload, req.headers, salt)) {
      return res.status(401).json({ error: "Invalid HitPay signature" });
    }

    const paymentStatus = String(payload.status || "").trim().toLowerCase();
    if (paymentStatus !== "completed" && paymentStatus !== "succeeded") {
      return res.status(200).json({ received: true, ignoredStatus: paymentStatus });
    }

    const tokenOrder = verifyOrderToken(req.query?.token);
    const orderId =
      tokenOrder?.orderId ||
      String(payload.reference_number || payload.payment_request_id || "GZ-ORDER");

    const paymentId = String(
      payload.payment_id || payload.payment_request_id || ""
    );
    const paymentMethod = resolvePaymentMethodLabel(
      payload.payment_type || payload.payment_method || tokenOrder?.paymentMethod
    );
    const dedupeKey = String(
      payload.payment_request_id || payload.payment_id || orderId
    );

    if (processedOrdersInMemory.has(dedupeKey)) {
      return res.status(200).json({ received: true, duplicate: true });
    }

    const lockAcquired = await acquireWebhookLock(dedupeKey);
    if (!lockAcquired) {
      processedOrdersInMemory.add(dedupeKey);
      return res.status(200).json({ received: true, duplicate: true });
    }
    processedOrdersInMemory.add(dedupeKey);

    const resolvedOrder = tokenOrder
      ? {
          ...tokenOrder,
          paymentId,
          paymentMethod,
          dateStr: formatSgtReceiptDate(tokenOrder.dateStr || new Date()),
        }
      : {
          orderId,
          paymentId,
          paymentMethod,
          dateStr: formatSgtReceiptDate(new Date()),
          customerEmail: String(payload.email || "").trim(),
          fulfillmentMode: "delivery",
          name: String(payload.customer_name || payload.name || "").trim(),
          phone: String(payload.phone || payload.customer_phone || "").trim(),
          address: "",
          apartment: "",
          items: [
            {
              name: "Gazran 1998 Order",
              variant: "100ml",
              scentFamily: "",
              quantity: 1,
              price: Number(payload.amount) || 0,
              lineTotal: Number(payload.amount) || 0,
            },
          ],
          subtotal: Number(payload.amount) || 0,
          deliveryFee: 0,
          promoCode: "",
          discountAmount: 0,
          finalTotal: Number(payload.amount) || 0,
          total: Number(payload.amount) || 0,
        };

    const pdfBuffer = await buildInvoicePdfBuffer(resolvedOrder);
    const {
      ownerEmail,
      customerEmail,
      orderNumber,
      receiptFilename,
      finalPayable,
      customerEmailText,
      customerEmailHtml,
      ownerText,
    } = buildReceiptEmails(resolvedOrder);

    const transporter = createSmtpTransport();
    if (transporter) {
      const fromAddress = `"Gazran Fragrances" <${process.env.SMTP_USER}>`;
      const attachment = {
        filename: receiptFilename,
        content: pdfBuffer,
        contentType: "application/pdf",
      };

      const mailPromises = [];

      if (ownerEmail) {
        mailPromises.push(
          transporter.sendMail({
            from: fromAddress,
            to: ownerEmail,
            replyTo: customerEmail || ownerEmail,
            subject: `New Paid Order ${orderNumber} — ${formatSgdSymbol(
              finalPayable
            )}`,
            text: ownerText,
            attachments: [attachment],
          })
        );
      }

      if (customerEmail) {
        mailPromises.push(
          transporter.sendMail({
            from: fromAddress,
            to: customerEmail,
            replyTo: ownerEmail,
            subject: `Gazran Order Confirmation (${orderNumber}) · Receipt Attached`,
            text: customerEmailText,
            html: customerEmailHtml,
            attachments: [attachment],
          })
        );
      }

      await Promise.all(mailPromises);
    }

    const totalBottles = (resolvedOrder.items || []).reduce(
      (sum, it) => sum + Math.max(1, Number(it.quantity) || 1),
      0
    );
    const bottleSaleResult = await recordBottleSaleOnce(orderNumber, totalBottles);

    return res.status(200).json({
      received: true,
      orderId: orderNumber,
      receiptFilename,
      emailed: Boolean(transporter),
      bottlesCount: bottleSaleResult?.totalSold ?? null,
    });
  } catch (error) {
    return res.status(500).json({
      error: error?.message || "Webhook processing failed.",
    });
  }
}
