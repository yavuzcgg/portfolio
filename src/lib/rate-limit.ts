// Basit in-memory rate limit — serverless'ta instance başına sıfırlanır,
// bu sitenin ölçeği için kabul edilmiş bir sınırlama.
type Entry = { count: number; resetAt: number };

const buckets = new Map<string, Map<string, Entry>>();

export function rateLimited(
  bucket: string,
  key: string,
  { max, windowMs }: { max: number; windowMs: number },
): boolean {
  let store = buckets.get(bucket);
  if (!store) {
    store = new Map();
    buckets.set(bucket, store);
  }

  const now = Date.now();
  const entry = store.get(key);
  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}
