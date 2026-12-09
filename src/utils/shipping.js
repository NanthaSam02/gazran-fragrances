export const SHIPPING_RATES = {
  singapore: {
    key: "singapore",
    label: "Singapore Delivery",
    baseFee: 10,
    freeThreshold: 150,
  },
  pickup: {
    key: "pickup",
    label: "Boutique Pickup",
    baseFee: 0,
    freeThreshold: null,
  },
};

export const SHIPPING_PREF_KEY = "gz_shipping_mode_v1";
export const PROMO_PREF_KEY = "gz_promo_code_v1";
export const PROMO_CODE_TARGET = "GAZRAN10";

export function normalizePromoCode(code) {
  return String(code || "").trim().toUpperCase() === PROMO_CODE_TARGET
    ? PROMO_CODE_TARGET
    : "";
}

export function calculateOrderTotals(mode, subtotal, promoCode = "") {
  const numericSubtotal = Number(subtotal) || 0;
  const shippingFee = calculateShippingFee(mode, numericSubtotal);
  const baseTotal = Number((numericSubtotal + shippingFee).toFixed(2));
  const appliedPromo = normalizePromoCode(promoCode);
  const discountAmount = appliedPromo
    ? Number((baseTotal * 0.1).toFixed(2))
    : 0;
  const finalTotal = Number((baseTotal - discountAmount).toFixed(2));

  return {
    subtotal: numericSubtotal,
    shippingFee,
    baseTotal,
    promoCode: appliedPromo,
    discountAmount,
    finalTotal,
  };
}

export function formatSgd(amount, decimals = 2) {
  const num = Number(amount) || 0;
  return `SGD $${num.toFixed(decimals)}`;
}

export function calculateShippingFee(mode, subtotal) {
  const rule = SHIPPING_RATES[mode] || SHIPPING_RATES.singapore;
  const numericSubtotal = Number(subtotal) || 0;

  if (mode === "pickup" || rule.baseFee === 0) {
    return 0;
  }

  if (
    typeof rule.freeThreshold === "number" &&
    numericSubtotal > rule.freeThreshold
  ) {
    return 0;
  }

  return rule.baseFee;
}

export function formatShippingCost(fee) {
  const numericFee = Number(fee) || 0;
  return numericFee === 0 ? "Free" : formatSgd(numericFee);
}

export function getFreeShippingStatus(mode, subtotal) {
  const rule = SHIPPING_RATES[mode] || SHIPPING_RATES.singapore;
  const numericSubtotal = Number(subtotal) || 0;

  if (mode === "pickup" || !rule.freeThreshold) {
    return {
      qualified: true,
      threshold: null,
      remaining: 0,
      message: "Boutique / Showroom Pickup is Free.",
    };
  }

  const qualified = numericSubtotal > rule.freeThreshold;
  const remaining = Math.max(0, rule.freeThreshold - numericSubtotal);

  if (qualified) {
    return {
      qualified: true,
      threshold: rule.freeThreshold,
      remaining: 0,
      message: `Free ${rule.label} unlocked (subtotal above SGD $${rule.freeThreshold}).`,
    };
  }

  return {
    qualified: false,
    threshold: rule.freeThreshold,
    remaining,
    message:
      remaining > 0
        ? `Free ${rule.label} above SGD $${rule.freeThreshold} — add SGD $${remaining.toFixed(
            2
          )} more to unlock.`
        : `Free ${rule.label} applies on orders strictly above SGD $${rule.freeThreshold} (Fee: SGD $${rule.baseFee}).`,
  };
}
