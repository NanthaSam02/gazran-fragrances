export const BASE_BOTTLES_SOLD = 3125;

const COUNTER_NAMESPACE = "gazran-1998-sg";
const COUNTER_BASE_URL = `https://api.counterapi.dev/v1/${COUNTER_NAMESPACE}/bottles-sold`;
const OFFSET_CACHE_KEY = "gazran_live_bottles_offset";
const COUNTED_INVOICES_KEY = "gazran_counted_invoices";

const inFlightInvoices = new Set();

export function normalizeBottleOrderNumber(rawOrderId) {
  const cleaned = String(rawOrderId || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "");
  if (!cleaned) return "";
  const stripped = cleaned.replace(/^(INV-|RCP-)?(GZ-)?/i, "");
  return `GZ-${stripped || cleaned}`;
}

function readCachedOffset() {
  try {
    const val = Number(localStorage.getItem(OFFSET_CACHE_KEY) || 0);
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
}

function writeCachedOffset(offset) {
  try {
    const safeOffset = Math.max(0, Math.floor(Number(offset) || 0));
    localStorage.setItem(OFFSET_CACHE_KEY, String(safeOffset));
  } catch {
    // Ignore storage errors
  }
}

function readCountedInvoices() {
  try {
    const raw = localStorage.getItem(COUNTED_INVOICES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function markInvoiceCounted(orderKey) {
  if (!orderKey) return;
  try {
    const list = readCountedInvoices();
    if (!list.includes(orderKey)) {
      const next = [...list, orderKey].slice(-100);
      localStorage.setItem(COUNTED_INVOICES_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage errors
  }
}

export async function fetchLiveBottlesSold() {
  const cachedOffset = readCachedOffset();

  try {
    const res = await fetch(COUNTER_BASE_URL, { cache: "no-store" });
    if (!res.ok) {
      return BASE_BOTTLES_SOLD + cachedOffset;
    }
    const data = await res.json();
    const count = Math.max(0, Math.floor(Number(data?.count) || 0));
    writeCachedOffset(count);
    return BASE_BOTTLES_SOLD + count;
  } catch {
    return BASE_BOTTLES_SOLD + cachedOffset;
  }
}

async function acquireClientBottleLock(orderKey) {
  if (!orderKey) return true;
  const safeKey = `bottles-${orderKey}`
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 50);

  try {
    const res = await fetch(
      `https://api.counterapi.dev/v1/${COUNTER_NAMESPACE}/wh-lock-${safeKey}/up`,
      { cache: "no-store" }
    );
    if (!res.ok) return true;
    const data = await res.json();
    return Number(data?.count) <= 1;
  } catch {
    return true;
  }
}

export async function incrementLiveBottlesSold(
  quantity = 1,
  invoiceId = "",
  token = ""
) {
  const cachedOffset = readCachedOffset();
  const orderKey = normalizeBottleOrderNumber(invoiceId);

  if (orderKey) {
    const counted = readCountedInvoices();
    if (counted.includes(orderKey) || inFlightInvoices.has(orderKey)) {
      return BASE_BOTTLES_SOLD + cachedOffset;
    }
    inFlightInvoices.add(orderKey);
  }

  const safeQty = Math.max(1, Math.floor(Number(quantity) || 1));

  try {
    // 1. Prefer unified Vercel endpoint sharing global counterapi lock with hitpay-webhook
    if (orderKey || token) {
      try {
        const apiRes = await fetch("/api/record-bottle-sale", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: orderKey || invoiceId,
            quantity: safeQty,
            token: token || undefined,
          }),
        });
        if (apiRes.ok) {
          const apiData = await apiRes.json().catch(() => null);
          if (apiData && apiData.ok) {
            if (typeof apiData.count === "number" && apiData.count >= 0) {
              writeCachedOffset(apiData.count);
              markInvoiceCounted(orderKey);
              return BASE_BOTTLES_SOLD + apiData.count;
            }
            const latestTotal = await fetchLiveBottlesSold();
            markInvoiceCounted(orderKey);
            return latestTotal;
          }
        }
      } catch {
        // Fall through to direct counterapi fallback (e.g. local Vite dev without /api)
      }
    }

    // 2. Direct counterapi.dev fallback respecting the same global order lock
    const lockAcquired = await acquireClientBottleLock(orderKey);
    if (!lockAcquired) {
      const currentTotal = await fetchLiveBottlesSold();
      markInvoiceCounted(orderKey);
      return currentTotal;
    }

    let latestCount = null;
    for (let i = 0; i < safeQty; i += 1) {
      const upRes = await fetch(`${COUNTER_BASE_URL}/up`, {
        cache: "no-store",
      }).catch(() => null);
      if (upRes && upRes.ok) {
        const upData = await upRes.json().catch(() => null);
        const parsed = Number(upData?.count);
        if (Number.isFinite(parsed) && parsed >= 0) {
          latestCount = Math.floor(parsed);
        }
      }
    }

    const resolvedCount =
      latestCount !== null ? latestCount : cachedOffset + safeQty;
    writeCachedOffset(resolvedCount);
    markInvoiceCounted(orderKey);
    return BASE_BOTTLES_SOLD + resolvedCount;
  } catch {
    return BASE_BOTTLES_SOLD + cachedOffset;
  } finally {
    if (orderKey) {
      inFlightInvoices.delete(orderKey);
    }
  }
}
