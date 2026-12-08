export const BASE_BOTTLES_SOLD = 3125;

const COUNTER_BASE_URL =
  "https://api.counterapi.dev/v1/gazran-1998-sg/bottles-sold";
const OFFSET_CACHE_KEY = "gazran_live_bottles_offset";
const COUNTED_INVOICES_KEY = "gazran_counted_invoices";

const inFlightInvoices = new Set();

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

function markInvoiceCounted(invoiceId) {
  if (!invoiceId) return;
  try {
    const list = readCountedInvoices();
    if (!list.includes(invoiceId)) {
      const next = [...list, invoiceId].slice(-100);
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

export async function incrementLiveBottlesSold(quantity = 1, invoiceId = "") {
  const cachedOffset = readCachedOffset();

  if (invoiceId) {
    const counted = readCountedInvoices();
    if (counted.includes(invoiceId) || inFlightInvoices.has(invoiceId)) {
      return BASE_BOTTLES_SOLD + cachedOffset;
    }
    inFlightInvoices.add(invoiceId);
  }

  const safeQty = Math.max(1, Math.floor(Number(quantity) || 1));

  try {
    const responses = await Promise.all(
      Array.from({ length: safeQty }, () =>
        fetch(`${COUNTER_BASE_URL}/up`, { cache: "no-store" })
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null)
      )
    );

    const validCounts = responses
      .map((item) => Number(item?.count))
      .filter((num) => Number.isFinite(num) && num >= 0);

    const latestCount =
      validCounts.length > 0
        ? Math.max(...validCounts)
        : cachedOffset + safeQty;

    writeCachedOffset(latestCount);
    markInvoiceCounted(invoiceId);
    return BASE_BOTTLES_SOLD + latestCount;
  } catch {
    const fallbackOffset = cachedOffset + safeQty;
    writeCachedOffset(fallbackOffset);
    markInvoiceCounted(invoiceId);
    return BASE_BOTTLES_SOLD + fallbackOffset;
  } finally {
    if (invoiceId) {
      inFlightInvoices.delete(invoiceId);
    }
  }
}
