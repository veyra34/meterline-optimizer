export type RateLimitScope = "parse" | "reports";

interface ScopeConfig {
  windowMs: number;
  maxRequestsPerWindow: number;
  dailyGlobalLimit: number;
  windowReason: string;
  dailyReason: string;
}

interface ScopeState {
  ipHits: Map<string, number[]>;
  dailyCount: number;
  dailyResetKey: string;
}

const SCOPE_CONFIGS: Record<RateLimitScope, ScopeConfig> = {
  parse: {
    windowMs: 60_000,
    maxRequestsPerWindow: 10,
    dailyGlobalLimit: 250,
    windowReason:
      "Too many AI intake requests. Please wait a minute or use the manual form.",
    dailyReason:
      "Daily AI intake limit reached. Please use the manual form.",
  },
  reports: {
    windowMs: 60_000,
    maxRequestsPerWindow: 20,
    dailyGlobalLimit: 1_000,
    windowReason:
      "Too many report requests. Please wait a minute before trying again.",
    dailyReason:
      "Daily report save limit reached. Please try again tomorrow.",
  },
};

function createScopeState(): ScopeState {
  return {
    ipHits: new Map<string, number[]>(),
    dailyCount: 0,
    dailyResetKey: new Date().toISOString().slice(0, 10),
  };
}

const scopeStates: Record<RateLimitScope, ScopeState> = {
  parse: createScopeState(),
  reports: createScopeState(),
};

export function checkRateLimit(
  ip: string,
  scope: RateLimitScope = "parse"
): { allowed: boolean; reason?: string } {
  const config = SCOPE_CONFIGS[scope];
  const state = scopeStates[scope];

  const today = new Date().toISOString().slice(0, 10);
  if (today !== state.dailyResetKey) {
    state.dailyResetKey = today;
    state.dailyCount = 0;
  }

  if (state.dailyCount >= config.dailyGlobalLimit) {
    return { allowed: false, reason: config.dailyReason };
  }

  const now = Date.now();
  const timestamps = (state.ipHits.get(ip) ?? []).filter(
    (t) => now - t < config.windowMs
  );

  if (timestamps.length >= config.maxRequestsPerWindow) {
    return { allowed: false, reason: config.windowReason };
  }

  timestamps.push(now);
  state.ipHits.set(ip, timestamps);
  state.dailyCount += 1;

  return { allowed: true };
}

export function resetRateLimitsForTest() {
  scopeStates.parse = createScopeState();
  scopeStates.reports = createScopeState();
}
