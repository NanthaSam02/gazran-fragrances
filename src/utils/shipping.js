export const SHIPPING_RATES = {
  singapore: {
    key: "singapore",
    label: "Singapore Delivery",
    baseFee: 10,
    freeThreshold: 200,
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
export const PROMO_CODE_TARGET = "GAZRAN5";
export const PROMO_DISCOUNT_RATE = 0.05;
export const PROMO_DISCOUNT_PERCENT = 5;

export function normalizePromoCode(code) {
  return String(code || "").trim().toUpperCase() === PROMO_CODE_TARGET
    ? PROMO_CODE_TARGET
    : "";
}

export function validatePromoCodeInput(code) {
  const cleaned = String(code || "").trim().toUpperCase();
  if (!cleaned) {
    return {
      valid: false,
      code: "",
      message: `Enter promo code ${PROMO_CODE_TARGET} to unlock ${PROMO_DISCOUNT_PERCENT}% off.`,
    };
  }
  if (cleaned !== PROMO_CODE_TARGET) {
    return {
      valid: false,
      code: "",
      message: `Invalid promo code. Enter ${PROMO_CODE_TARGET} for ${PROMO_DISCOUNT_PERCENT}% off.`,
    };
  }
  return {
    valid: true,
    code: PROMO_CODE_TARGET,
    message: `${PROMO_CODE_TARGET} applied — ${PROMO_DISCOUNT_PERCENT}% off deducted from your total.`,
  };
}

export function calculateOrderTotals(mode, subtotal, promoCode = "") {
  const numericSubtotal = Number(subtotal) || 0;
  const shippingFee = calculateShippingFee(mode, numericSubtotal);
  const baseTotal = Number((numericSubtotal + shippingFee).toFixed(2));
  const appliedPromo = normalizePromoCode(promoCode);
  const discountAmount = appliedPromo
    ? Number((baseTotal * PROMO_DISCOUNT_RATE).toFixed(2))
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
    numericSubtotal >= rule.freeThreshold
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

  const qualified = numericSubtotal >= rule.freeThreshold;
  const remaining = Math.max(0, rule.freeThreshold - numericSubtotal);

  if (qualified) {
    return {
      qualified: true,
      threshold: rule.freeThreshold,
      remaining: 0,
      message: `Free ${rule.label} unlocked (orders SGD $${rule.freeThreshold} & above).`,
    };
  }

  return {
    qualified: false,
    threshold: rule.freeThreshold,
    remaining,
    message: `Free ${rule.label} on orders SGD $${rule.freeThreshold} & above — add SGD $${remaining.toFixed(
      2
    )} more to unlock.`,
  };
}
