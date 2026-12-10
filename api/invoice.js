import {
  verifyOrderToken,
  buildInvoicePdfBuffer,
  getReceiptMeta,
  formatSgtReceiptDate,
  resolvePaymentMethodLabel,
} from "./_lib.js";

function sanitizeOrderId(rawId) {
  const cleaned = String(rawId || "")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 48);
  return cleaned || "GZ-000000";
}

function parseFallbackItems(rawItems) {
  if (!rawItems) return [];
  try {
    const parsed = JSON.parse(String(rawItems));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const query = req.query || {};
    const token = typeof query.token === "string" ? query.token.trim() : "";
    const rawOrderId = query.orderId || query.reference || query.id || "";
    const paymentId =
      typeof query.paymentId === "string" ? query.paymentId.trim() : "";
    const paymentMethod =
      typeof query.paymentMethod === "string" ? query.paymentMethod.trim() : "";

    const verifiedOrder = token ? verifyOrderToken(token) : null;

    let receiptOrder;
    if (verifiedOrder) {
      receiptOrder = {
        ...verifiedOrder,
        orderId: sanitizeOrderId(verifiedOrder.orderId || rawOrderId),
        paymentId: paymentId || verifiedOrder.paymentId || "",
        paymentMethod: paymentMethod
          ? resolvePaymentMethodLabel(paymentMethod)
          : verifiedOrder.paymentMethod || "",
      };
    } else {
      if (!rawOrderId) {
        return res.status(400).json({
          error: "Missing orderId or order token query parameter.",
        });
      }

      const safeId = sanitizeOrderId(rawOrderId);
      const fulfillmentMode = query.mode === "pickup" ? "pickup" : "delivery";
      const parsedTotal = Number(query.finalTotal ?? query.total) || 0;
      const parsedFee = Number(query.fee) || 0;
      const parsedDiscount = Number(query.discount) || 0;
      const parsedSubtotal =
        Number(query.subtotal) ||
        Math.max(0, parsedTotal + parsedDiscount - parsedFee);
      const fallbackItems = parseFallbackItems(query.items);

      receiptOrder = {
        orderId: safeId,
        dateStr:
          typeof query.date === "string" && query.date
            ? query.date
            : formatSgtReceiptDate(new Date()),
        customerEmail: typeof query.email === "string" ? query.email : "",
        fulfillmentMode,
        name: typeof query.name === "string" ? query.name : "",
        phone: typeof query.phone === "string" ? query.phone : "",
        address: typeof query.address === "string" ? query.address : "",
        apartment: typeof query.apartment === "string" ? query.apartment : "",
        paymentId,
        paymentMethod: paymentMethod
          ? resolvePaymentMethodLabel(paymentMethod)
          : "",
        promoCode: typeof query.promoCode === "string" ? query.promoCode : "",
        discountAmount: parsedDiscount,
        finalTotal: parsedTotal,
        items:
          fallbackItems.length > 0
            ? fallbackItems
            : [
                {
                  name: `Gazran 1998 Order (${safeId})`,
                  variant: "100 ml",
                  scentFamily: "Gazran Signature Collection",
                  quantity: 1,
                  price: parsedSubtotal,
                  lineTotal: parsedSubtotal,
                },
              ],
        subtotal: parsedSubtotal,
        deliveryFee: parsedFee,
        total: parsedTotal,
      };
    }

    const pdfBuffer = await buildInvoicePdfBuffer(receiptOrder);
    const { receiptFilename } = getReceiptMeta(receiptOrder);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${receiptFilename}"`
    );
    res.setHeader("Cache-Control", "private, max-age=3600");
    return res.status(200).send(pdfBuffer);
  } catch (error) {
    return res.status(500).json({
      error: error?.message || "Failed to generate PDF receipt.",
    });
  }
}
