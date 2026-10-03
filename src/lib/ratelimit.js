// Simple in-memory rate limiter. Ek server instance ke liye theek hai.
// Phase 1 mein Upstash Redis se replace karenge (multi-instance ke liye).
const buckets = new Map();

export function rateLimit(key, { limit, windowMs }) {
  const now = Date.now();

  if (buckets.size > 10000) {
    for (const [k, v] of buckets) if (now > v.reset) buckets.delete(k);
  }

  const b = buckets.get(key);
  if (!b || now > b.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, remaining: limit - 1 };
  }

  b.count += 1;
  if (b.count > limit) {
    return { ok: false, retryAfter: Math.ceil((b.reset - now) / 1000) };
  }
  return { ok: true, remaining: limit - b.count };
}

export function getIp(req) {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  );
}