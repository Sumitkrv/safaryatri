// Sliding-window in-memory rate limiter (zero external deps).
// Suitable for single-node dev/tests & per-instance Vercel burst protection.
// Phase 18 production deployment docs recommend backing this with Redis/Upstash for multi-region scale.

const buckets = new Map();

export function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 20, keyPrefix = 'global', maxBuckets = 5000 } = {}) {
  let checks = 0;

  function pruneExpired(now) {
    const cutoff = now - windowMs;
    for (const [k, list] of buckets.entries()) {
      const kept = list.filter((t) => t > cutoff);
      if (kept.length === 0) buckets.delete(k);
      else buckets.set(k, kept);
    }
  }

  return {
    check(key, now = Date.now()) {
      checks += 1;
      if (checks % 250 === 0 || buckets.size > maxBuckets) {
        pruneExpired(now);
        if (buckets.size > maxBuckets) {
          const overflow = buckets.size - maxBuckets;
          let removed = 0;
          for (const k of buckets.keys()) {
            buckets.delete(k);
            removed += 1;
            if (removed >= overflow) break;
          }
        }
      }
      const bucketKey = `${keyPrefix}:${key}`;
      const cutoff = now - windowMs;
      const timestamps = (buckets.get(bucketKey) || []).filter((t) => t > cutoff);
      if (timestamps.length >= max) {
        const retryAfterSeconds = Math.max(1, Math.ceil((timestamps[0] + windowMs - now) / 1000));
        return { allowed: false, remaining: 0, retryAfterSeconds };
      }
      timestamps.push(now);
      buckets.set(bucketKey, timestamps);
      return { allowed: true, remaining: Math.max(0, max - timestamps.length), retryAfterSeconds: 0 };
    },
    reset(key) {
      if (key) buckets.delete(`${keyPrefix}:${key}`);
      else {
        for (const k of buckets.keys()) {
          if (k.startsWith(`${keyPrefix}:`)) buckets.delete(k);
        }
      }
    },
  };
}
