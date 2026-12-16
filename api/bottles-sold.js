import {
  BASE_BOTTLES_SOLD,
  fetchLiveBottlesCountServer,
} from "./_lib.js";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const current = await fetchLiveBottlesCountServer();
    const count = current ? current.count : 0;
    const totalSold = BASE_BOTTLES_SOLD + count;

    res.setHeader("Cache-Control", "no-store, max-age=0");
    return res.status(200).json({
      baseCount: BASE_BOTTLES_SOLD,
      count,
      totalSold,
      source: current ? current.source : "fallback",
    });
  } catch (error) {
    return res.status(200).json({
      baseCount: BASE_BOTTLES_SOLD,
      count: 0,
      totalSold: BASE_BOTTLES_SOLD,
      source: "error-fallback",
      warning: error?.message || "Counter fetch fallback",
    });
  }
}
