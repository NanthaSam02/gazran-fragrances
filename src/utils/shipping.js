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
export const PROMO_CODE_TARGET = "XMAS10";
// Valid through Sunday 27 Dec 2026 23:59:59 Singapore Time (UTC+08:00)
export const XMAS10_EXPIRES_AT = "2026-12-27T23:59:59+08:00";
export const XMAS10_EXPIRES_MS = Date.parse("2026-12-27T23:59:59+08:00");
export const XMAS10_EXPIRED_MESSAGE =
  "This promo code has expired (valid until Sunday 27 Dec 2026, 23:59 SGT).";

// TEMPORARY TEST FLAG: Set to true (keep false in production) to test the
// post-cutoff expired state across the pop-up (auto-hidden), Cart, and Checkout.
export const FORCE_EXPIRE_XMAS10_FOR_TESTING = false;

export function getEffectivePromoNow(now = Date.now()) {
  if (FORCE_EXPIRE_XMAS10_FOR_TESTING) {
    return XMAS10_EXPIRES_MS + 1000;
  }
  return Number(now);
}

export function isPromoCodeExpired(code = PROMO_CODE_TARGET, now = Date.now()) {
  const cleaned = String(code || "").trim().toUpperCase();
  if (cleaned !== PROMO_CODE_TARGET) return false;
  return getEffectivePromoNow(now) > XMAS10_EXPIRES_MS;
}

export function getXmas10CountdownParts(now = Date.now()) {
  const effectiveNow = getEffectivePromoNow(now);
  const expired = effectiveNow > XMAS10_EXPIRES_MS;
  const remainingMs = Math.max(0, XMAS10_EXPIRES_MS - effectiveNow);
  const totalSeconds = Math.floor(remainingMs / 1000);
  const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(
    2,
    "0"
  );
  const seconds = String(totalSeconds % 60).padStart(2, "0");

  return {
    expired,
    remainingMs,
    formatted: `${hours}h ${minutes}m ${seconds}s`,
  };
}

export function normalizePromoCode(code, now = Date.now()) {
  const cleaned = String(code || "").trim().toUpperCase();
  if (cleaned !== PROMO_CODE_TARGET) return "";
  if (isPromoCodeExpired(cleaned, now)) return "";
  return PROMO_CODE_TARGET;
}

export function validatePromoCodeInput(code, now = Date.now()) {
  const cleaned = String(code || "").trim().toUpperCase();
  if (!cleaned) {
    return {
      valid: false,
      expired: false,
      code: "",
      message: `Enter promo code ${PROMO_CODE_TARGET} to unlock 10% off.`,
    };
  }
  if (cleaned !== PROMO_CODE_TARGET) {
    return {
      valid: false,
      expired: false,
      code: "",
      message: `Invalid promo code. Enter ${PROMO_CODE_TARGET} for 10% off.`,
    };
  }
  if (isPromoCodeExpired(cleaned, now)) {
    return {
      valid: false,
      expired: true,
      code: "",
      message: XMAS10_EXPIRED_MESSAGE,
    };
  }
  return {
    valid: true,
    expired: false,
    code: PROMO_CODE_TARGET,
    message: `${PROMO_CODE_TARGET} applied — 10% off deducted from your total.`,
  };
}

export function calculateOrderTotals(
  mode,
  subtotal,
  promoCode = "",
  now = Date.now()
) {
  const numericSubtotal = Number(subtotal) || 0;
  const shippingFee = calculateShippingFee(mode, numericSubtotal);
  const baseTotal = Number((numericSubtotal + shippingFee).toFixed(2));
  const appliedPromo = normalizePromoCode(promoCode, now);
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
