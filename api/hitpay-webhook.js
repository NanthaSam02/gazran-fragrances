import crypto from "node:crypto";
import nodemailer from "nodemailer";
import {
  verifyOrderToken,
  buildInvoicePdfBuffer,
  acquireWebhookLock,
  incrementBottlesCounterServer,
  formatSgd,
} from "./_lib.js";

export const config = {
  api: {
    bodyParser: false,
  },
};

const processedOrdersInMemory = new Set();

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
      ? { ...tokenOrder, paymentId }
      : {
          orderId,
          paymentId,
          dateStr: new Date().toLocaleString("en-SG", {
            timeZone: "Asia/Singapore",
          }),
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

    const ownerEmail = process.env.OWNER_EMAIL || "admin@gazranfragrances.com";
    const customerEmail = resolvedOrder.customerEmail;
    const isPickup = resolvedOrder.fulfillmentMode === "pickup";
    const fulfillmentSummary = isPickup
      ? "Boutique Pickup (Free) — 1 Syed Alwi Rd, #03-01 Song Lin Building, Singapore 207628"
      : `Singapore Delivery — ${resolvedOrder.address || ""}${
          resolvedOrder.apartment ? `, ${resolvedOrder.apartment}` : ""
        }`;

    const itemsLines = (resolvedOrder.items || [])
      .map((it) => {
        const scent = it.scentFamily ? ` — ${it.scentFamily}` : "";
        return `• ${it.name}${scent} (${it.variant || "100ml"}) × ${it.quantity} = ${formatSgd(
          it.lineTotal ?? Number(it.price) * Number(it.quantity)
        )}`;
      })
      .join("\n");

    const discountAmount = Number(resolvedOrder.discountAmount) || 0;
    const finalPayable =
      resolvedOrder.finalTotal !== undefined
        ? Number(resolvedOrder.finalTotal)
        : Number(resolvedOrder.total);

    const emailBodyText = [
      `GAZRAN 1998 — Official Order Confirmation & Invoice`,
      `Gazran Global Pte Ltd (UEN: 202607390D)`,
      ``,
      `Order / Invoice ID: ${resolvedOrder.orderId}`,
      paymentId ? `HitPay Payment ID: ${paymentId}` : null,
      resolvedOrder.name ? `Customer Name: ${resolvedOrder.name}` : null,
      customerEmail ? `Customer Email: ${customerEmail}` : null,
      resolvedOrder.phone ? `Phone Number: ${resolvedOrder.phone}` : null,
      `Fulfillment: ${fulfillmentSummary}`,
      ``,
      `Items:`,
      itemsLines,
      ``,
      `Subtotal: ${formatSgd(resolvedOrder.subtotal)}`,
      `Delivery / Pickup: ${
        Number(resolvedOrder.deliveryFee) === 0
          ? "Free"
          : formatSgd(resolvedOrder.deliveryFee)
      }`,
      discountAmount > 0 || resolvedOrder.promoCode
        ? `Promo (${resolvedOrder.promoCode || "GAZRAN10"} 10% OFF): -${formatSgd(
            discountAmount
          )}`
        : null,
      `Total Paid: ${formatSgd(finalPayable)}`,
      ``,
      `Your official PDF invoice (Invoice-${resolvedOrder.orderId}.pdf) is attached.`,
    ]
      .filter(Boolean)
      .join("\n");

    const transporter = createSmtpTransport();
    if (transporter) {
      const fromAddress = `"Gazran Fragrances" <${process.env.SMTP_USER}>`;
      const attachment = {
        filename: `Invoice-${resolvedOrder.orderId}.pdf`,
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
            subject: `New Paid Order ${resolvedOrder.orderId} — ${formatSgd(
              finalPayable
            )}`,
            text: emailBodyText,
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
            subject: `Your Gazran 1998 Order & Official Invoice (${resolvedOrder.orderId})`,
            text: emailBodyText,
            attachments: [attachment],
          })
        );
      }

      await Promise.all(mailPromises);
    }

    const totalBottles = (resolvedOrder.items || []).reduce(
      (sum, it) => sum + (Number(it.quantity) || 1),
      0
    );
    await incrementBottlesCounterServer(totalBottles);

    return res.status(200).json({
      received: true,
      orderId: resolvedOrder.orderId,
      emailed: Boolean(transporter),
    });
  } catch (error) {
    return res.status(500).json({
      error: error?.message || "Webhook processing failed.",
    });
  }
}
