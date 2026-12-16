export const BASE_BOTTLES_SOLD = 3128;

const COUNTER_NAMESPACE = "gazran-1998-sg";
const COUNTERAPI_V2_URL = `https://api.counterapi.dev/v2/${COUNTER_NAMESPACE}/bottles-sold`;
const MILES_COUNTAPI_BASE = "https://countapi.mileshilliard.com/api/v1";
const OFFSET_CACHE_KEY = "gazran_live_bottles_offset";
const COUNTED_INVOICES_KEY = "gazran_counted_invoices";

const inFlightInvoices = new Set();

export function parseCounterValue(json) {
  const raw = Number(
    json?.data?.up_count ??
      json?.data?.count ??
      json?.up_count ??
      json?.count ??
      json?.value ??
      0
  );
  return Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : 0;
}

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

  // 1. Prefer same-origin serverless route (avoids CORS and supports KV/v2/fallback)
  try {
    const apiRes = await fetch("/api/bottles-sold", { cache: "no-store" });
    if (apiRes.ok) {
      const apiData = await apiRes.json().catch(() => null);
      if (apiData && typeof apiData.count === "number") {
        const safeCount = Math.max(0, Math.floor(apiData.count));
        writeCachedOffset(safeCount);
        return BASE_BOTTLES_SOLD + safeCount;
      }
    }
  } catch {
    // Fall through on pure static dev without /api
  }

  // 2. Direct CounterAPI v2 read fallback
  try {
    const v2Res = await fetch(COUNTERAPI_V2_URL, { cache: "no-store" });
    if (v2Res.ok) {
      const v2Data = await v2Res.json();
      const count = parseCounterValue(v2Data);
      writeCachedOffset(count);
      return BASE_BOTTLES_SOLD + count;
    }
  } catch {
    // Fall through
  }

  // 3. Direct persistent CountAPI fallback
  try {
    const milesRes = await fetch(
      `${MILES_COUNTAPI_BASE}/get/${COUNTER_NAMESPACE}-bottles-sold`,
      { cache: "no-store" }
    );
    if (milesRes.ok) {
      const milesData = await milesRes.json();
      const count = parseCounterValue(milesData);
      writeCachedOffset(count);
      return BASE_BOTTLES_SOLD + count;
    }
  } catch {
    // Fall through
  }

  return BASE_BOTTLES_SOLD + cachedOffset;
}

async function acquireClientBottleLock(orderKey) {
  if (!orderKey) return true;
  const safeKey = `bottles-${orderKey}`
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 50);

  try {
    const v2Res = await fetch(
      `https://api.counterapi.dev/v2/${COUNTER_NAMESPACE}/wh-lock-${safeKey}/up`,
      { cache: "no-store" }
    );
    if (v2Res.ok) {
      const v2Data = await v2Res.json();
      return parseCounterValue(v2Data) <= 1;
    }
  } catch {
    // Fall through
  }

  try {
    const milesRes = await fetch(
      `${MILES_COUNTAPI_BASE}/hit/${COUNTER_NAMESPACE}-wh-lock-${safeKey}`,
      { cache: "no-store" }
    );
    if (milesRes.ok) {
      const milesData = await milesRes.json();
      return parseCounterValue(milesData) <= 1;
    }
  } catch {
    // Allow fallback
  }

  return true;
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
    // 1. Prefer unified Vercel endpoint sharing global lock with hitpay-webhook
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
        // Fall through on pure static dev without /api
      }
    }

    // 2. Direct fallback respecting the global order lock
    const lockAcquired = await acquireClientBottleLock(orderKey);
    if (!lockAcquired) {
      const currentTotal = await fetchLiveBottlesSold();
      markInvoiceCounted(orderKey);
      return currentTotal;
    }

    let latestCount = null;
    let useV2 = true;
    for (let i = 0; i < safeQty; i += 1) {
      if (useV2) {
        const v2Res = await fetch(`${COUNTERAPI_V2_URL}/up`, {
          cache: "no-store",
        }).catch(() => null);
        if (v2Res && v2Res.ok) {
          const v2Data = await v2Res.json().catch(() => null);
          latestCount = parseCounterValue(v2Data);
          continue;
        }
        useV2 = false;
      }

      const milesRes = await fetch(
        `${MILES_COUNTAPI_BASE}/hit/${COUNTER_NAMESPACE}-bottles-sold`,
        { cache: "no-store" }
      ).catch(() => null);
      if (milesRes && milesRes.ok) {
        const milesData = await milesRes.json().catch(() => null);
        latestCount = parseCounterValue(milesData);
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
