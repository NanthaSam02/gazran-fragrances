import { signOrderToken, formatSgtReceiptDate } from "./_lib.js";

const XMAS10_EXPIRES_MS = Date.parse("2026-12-27T23:59:59+08:00");
const XMAS10_EXPIRED_MESSAGE =
  "This promo code has expired (valid until Sunday 27 Dec 2026, 23:59 SGT).";
const OUT_OF_STOCK_PRODUCT_IDS = new Set(["gz-06", "gz-11", "gz-17"]);
const OUT_OF_STOCK_PRODUCT_NAMES = new Set([
  "powder theory",
  "palm money",
  "mango inferno",
]);

function cleanEnvUrl(rawValue, fallbackUrl) {
  const value = String(rawValue || fallbackUrl).trim();
  const markdownMatch = value.match(/\((https?:\/\/[^)]+)\)/);
  const extracted = markdownMatch ? markdownMatch[1] : value;
  const cleaned = extracted.replace(/[[\]"'<>]/g, "").trim();
  return cleaned || fallbackUrl;
}

function computeSingaporeShippingFee(mode, subtotal) {
  if (mode === "pickup") return 0;
  return subtotal >= 200 ? 0 : 10;
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const hitpayApiKey = String(
      process.env.HITPAY_API_KEY || process.env.HitPayLiveAPIKey || ""
    ).trim();

    const cleanedHitpayUrl = cleanEnvUrl(
      process.env.HITPAY_API_URL,
      "https://api.hit-pay.com/v1/payment-requests"
    );

    let hitpayApiUrl;
    try {
      hitpayApiUrl = new URL(cleanedHitpayUrl);
    } catch {
      return res.status(500).json({
        error: `Invalid HITPAY_API_URL configured on the server ("${cleanedHitpayUrl}"). Expected a valid URL like https://api.hit-pay.com/v1/payment-requests.`,
      });
    }

    const cleanedSiteUrl = cleanEnvUrl(
      process.env.SITE_URL,
      "https://gazranfragrances.com"
    ).replace(/\/+$/, "");

    let siteUrl;
    try {
      siteUrl = new URL(cleanedSiteUrl).toString().replace(/\/+$/, "");
    } catch {
      return res.status(500).json({
        error: `Invalid SITE_URL configured on the server ("${cleanedSiteUrl}"). Expected a valid URL like https://gazranfragrances.com.`,
      });
    }

    if (!hitpayApiKey) {
      return res.status(500).json({
        error:
          "HitPay API key is missing on the server (set HITPAY_API_KEY or HitPayLiveAPIKey).",
      });
    }

    const body =
      typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

    const customerEmail = String(body.customerEmail || "").trim();
    const fulfillmentMode =
      body.fulfillmentMode === "pickup" ? "pickup" : "delivery";
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const address =
      fulfillmentMode === "pickup" ? "" : String(body.address || "").trim();
    const apartment =
      fulfillmentMode === "pickup" ? "" : String(body.apartment || "").trim();
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const normalizedPromo = String(body.promoCode || "").trim().toUpperCase();
    if (normalizedPromo === "XMAS10" && Date.now() > XMAS10_EXPIRES_MS) {
      return res.status(400).json({ error: XMAS10_EXPIRED_MESSAGE });
    }
    const promoCode = normalizedPromo === "XMAS10" ? "XMAS10" : "";

    if (!customerEmail || !customerEmail.includes("@")) {
      return res.status(400).json({ error: "Valid customer email is required." });
    }
    if (!name) {
      return res.status(400).json({ error: "Full name is required." });
    }
    if (!phone) {
      return res.status(400).json({ error: "Phone number is required." });
    }
    if (fulfillmentMode === "delivery" && !address) {
      return res.status(400).json({
        error: "Delivery address is required for Singapore delivery.",
      });
    }
    if (rawItems.length === 0) {
      return res.status(400).json({ error: "Order items cannot be empty." });
    }

    const hasOutOfStockVariant = rawItems.some((it) => {
      const normalized = String(it?.variant || it?.size || it?.selectedSize || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "");
      return normalized === "10ml";
    });
    if (hasOutOfStockVariant) {
      return res.status(400).json({
        error:
          "The 10ml size is currently out of stock. Please remove 10ml items or switch to 100ml.",
      });
    }

    const outOfStockProduct = rawItems.find((it) => {
      const id = String(it?.id || "").trim().toLowerCase();
      const itemName = String(it?.name || "").trim().toLowerCase();
      return (
        OUT_OF_STOCK_PRODUCT_IDS.has(id) ||
        OUT_OF_STOCK_PRODUCT_NAMES.has(itemName)
      );
    });
    if (outOfStockProduct) {
      return res.status(400).json({
        error: `"${String(
          outOfStockProduct.name || "Selected fragrance"
        ).trim()}" is currently out of stock. Please remove it from your bag before checking out.`,
      });
    }

    const normalizedItems = rawItems.map((it) => {
      const qty = Math.max(1, Math.floor(Number(it.quantity) || 1));
      const price = Math.max(0, Number(it.price) || 0);
      return {
        name: String(it.name || "Gazran Fragrance").slice(0, 80),
        variant: String(it.variant || it.size || "100ml").slice(0, 24),
        scentFamily: String(it.scentFamily || "").slice(0, 48),
        quantity: qty,
        price,
        lineTotal: Number((price * qty).toFixed(2)),
      };
    });

    const computedSubtotal = Number(
      normalizedItems.reduce((sum, it) => sum + it.lineTotal, 0).toFixed(2)
    );
    const computedDeliveryFee = computeSingaporeShippingFee(
      fulfillmentMode,
      computedSubtotal
    );
    const baseTotal = Number(
      (computedSubtotal + computedDeliveryFee).toFixed(2)
    );
    const discountAmount = promoCode
      ? Number((baseTotal * 0.1).toFixed(2))
      : 0;
    const finalTotal = Number((baseTotal - discountAmount).toFixed(2));
    if (finalTotal <= 0) {
      return res.status(400).json({
        error: "Order total must be greater than SGD $0.00.",
      });
    }

    const orderId = String(
      body.orderId ||
        body.invoiceNumber ||
        `INV-GZ-${Date.now().toString().slice(-6)}`
    )
      .replace(/[^a-zA-Z0-9_-]/g, "")
      .slice(0, 40);

    const orderPayload = {
      orderId,
      dateStr: formatSgtReceiptDate(new Date()),
      customerEmail,
      fulfillmentMode,
      name,
      phone,
      address,
      apartment,
      items: normalizedItems,
      subtotal: computedSubtotal,
      deliveryFee: computedDeliveryFee,
      baseTotal,
      promoCode,
      discountAmount,
      finalTotal,
      total: finalTotal,
    };

    const orderToken = signOrderToken(orderPayload);
    const redirectUrl = `${siteUrl}/order-placed?orderId=${encodeURIComponent(
      orderId
    )}&token=${encodeURIComponent(orderToken)}`;
    const webhookUrl = `${siteUrl}/api/hitpay-webhook?token=${encodeURIComponent(
      orderToken
    )}`;

    const totalBottles = normalizedItems.reduce((s, it) => s + it.quantity, 0);

    const hitpayResponse = await fetch(hitpayApiUrl.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
        "HitPAY-Api-Key": hitpayApiKey,
        "X-BUSINESS-API-KEY": hitpayApiKey,
      },
      body: JSON.stringify({
        amount: finalTotal.toFixed(2),
        currency: "SGD",
        email: customerEmail,
        name,
        phone,
        purpose: `Gazran 1998 Order ${orderId} (${totalBottles} ${
          totalBottles === 1 ? "bottle" : "bottles"
        })${promoCode ? ` [${promoCode} 10% OFF]` : ""}`,
        reference_number: orderId,
        redirect_url: redirectUrl,
        webhook: webhookUrl,
      }),
    });

    const hitpayData = await hitpayResponse.json().catch(() => ({}));

    if (!hitpayResponse.ok || !hitpayData?.url) {
      return res.status(hitpayResponse.status || 502).json({
        error:
          hitpayData?.message ||
          "Unable to create HitPay payment request. Please try again.",
      });
    }

    return res.status(200).json({
      checkoutUrl: hitpayData.url,
      paymentId: hitpayData.id || "",
      orderId,
      orderToken,
      promoCode,
      discountAmount,
      finalTotal,
    });
  } catch (error) {
    return res.status(500).json({
      error: error?.message || "Failed to initiate HitPay payment.",
    });
  }
}
