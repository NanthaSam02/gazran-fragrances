export const SHIPPING_RATES = {
  singapore: {
    key: "singapore",
    label: "Singapore Delivery",
    baseFee: 10,
    freeThreshold: 150,
  },
  overseas: {
    key: "overseas",
    label: "International Delivery",
    baseFee: 25,
    freeThreshold: 250,
  },
  pickup: {
    key: "pickup",
    label: "Boutique Pickup",
    baseFee: 0,
    freeThreshold: null,
  },
};

export const SHIPPING_PREF_KEY = "gz_shipping_mode_v1";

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
      message: "Showroom / Boutique Pickup is Free.",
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
        ? `Free ${rule.label} above SGD $${rule.freeThreshold} — SGD $${remaining.toFixed(
            2
          )} below threshold (Fee: SGD $${rule.baseFee}).`
        : `Free ${rule.label} applies on orders strictly above SGD $${rule.freeThreshold} (Current fee: SGD $${rule.baseFee}).`,
  };
}
