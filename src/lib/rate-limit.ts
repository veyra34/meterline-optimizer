const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 10;
const DAILY_GLOBAL_LIMIT = 250;

const ipHits = new Map<string, number[]>();
let dailyCount = 0;
let dailyResetKey = new Date().toISOString().slice(0, 10);

export function checkRateLimit(ip: string): { allowed: boolean; reason?: string } {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== dailyResetKey) {
    dailyResetKey = today;
    dailyCount = 0;
  }

  if (dailyCount >= DAILY_GLOBAL_LIMIT) {
    return { allowed: false, reason: "Daily AI intake limit reached. Please use the manual form." };
  }

  const now = Date.now();
  const timestamps = (ipHits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);

  if (timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    return { allowed: false, reason: "Too many requests. Please wait a minute or use the manual form." };
  }

  timestamps.push(now);
  ipHits.set(ip, timestamps);
  dailyCount += 1;

  return { allowed: true };
}