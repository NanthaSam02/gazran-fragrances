import {
  verifyOrderToken,
  getReceiptMeta,
  recordBottleSaleOnce,
} from "./_lib.js";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const body =
      typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};

    const tokenOrder = body.token ? verifyOrderToken(String(body.token)) : null;
    const rawOrderId =
      tokenOrder?.orderId || body.orderId || body.orderNumber || "";

    if (!rawOrderId) {
      return res.status(400).json({ error: "Order ID is required." });
    }

    const { orderNumber } = getReceiptMeta({ orderId: rawOrderId });

    const tokenBottles = Array.isArray(tokenOrder?.items)
      ? tokenOrder.items.reduce(
          (sum, it) => sum + Math.max(1, Math.floor(Number(it.quantity) || 1)),
          0
        )
      : 0;

    const rawQuantity = tokenBottles || Number(body.quantity) || 1;
    const totalBottles = Math.min(50, Math.max(1, Math.floor(rawQuantity)));

    const result = await recordBottleSaleOnce(orderNumber, totalBottles);
    return res.status(200).json({ ok: true, ...result });
  } catch (error) {
    return res.status(500).json({
      error: error?.message || "Failed to record bottle sale.",
    });
  }
}
