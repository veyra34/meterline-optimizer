# Automated Test Suite

Meterline has **20 automated tests across 5 test files** using Vitest (`vitest.config.ts`). All tests run in Node without external API keys or network access.

---

## Commands

```bash
# Run all 20 unit & schema tests
npm test

# TypeScript static typecheck
npm run typecheck

# ESLint check
npm run lint

# Full Next.js production build
npm run build
```

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci --legacy-peer-deps`, `npm run lint`, `npm run typecheck`, and `npm test` on every push and pull request to `main`.

---

## Test Inventory (5 Files, 20 Tests)

### 1. `tests/cost-engine.test.ts` (6 tests)
Covers deterministic pricing math and non-overlapping lever guarantees in `src/lib/cost-engine.ts`:
1. Calculates baseline `rawMonthlyCost` accurately (`claude-opus-5.5` at 1,000 reqs × 1,000 in / 1,000 out = `$24.00`).
2. **Proves levers do not double-count** in both `primary` (same-provider) and `crossProvider` passes (`downgrade + routing + caching + batch + meterline === currentMonthlyCost - finalWithMeterlineCost`).
3. Keeps `primary.recommendedModel.provider` locked to the user's current provider.
4. Enforces `0%` batch discount (`savingsBreakdown.batch === 0`) and `0%` agentic routing (`savingsBreakdown.routing === 0`) for DeepSeek models.
5. Honors custom `routingShareOverride` when provided on a workload line.
6. Throws `"Unknown modelId"` when given an invalid `modelId`.

### 2. `tests/intake-schema.test.ts` (3 tests)
Covers `ParseResponseSchema` validation in `src/lib/intake-schema.ts`:
1. Accepts a valid AI-parsed workload array including `inferredFields`.
2. Rejects an invented `modelId` not present in `src/data/models.ts`.
3. Rejects out-of-range `cachedPrefixShare` (`> 1`) and negative `requestsPerMonth`.

### 3. `tests/report-schema.test.ts` (3 tests)
Covers `CreateReportRequestSchema` validation in `src/lib/report-schema.ts`:
1. Allows anonymous `standard` share reports without an email while normalizing blank optional strings.
2. Requires a valid email when `reportType` is `"price_alert"`.
3. Rejects malformed email addresses.

### 4. `tests/rate-limit.test.ts` (3 tests)
Covers `checkRateLimit` isolation and quota enforcement in `src/lib/rate-limit.ts`:
1. Isolates per-IP window (`10/min` on `"parse"`) so exhausting `"parse"` still permits `"reports"` for the same IP.
2. Enforces the separate `"reports"` per-IP limit (`20/min`) without affecting `"parse"`.
3. Verifies separate daily global caps so 250 `"reports"` calls do not exhaust `"parse"`'s 250/day cap.

### 5. `tests/format.test.ts` (5 tests)
Covers UI formatting, provider model filtering, aggregation, and plain-text export in `src/lib/format.ts`:
1. Filters models strictly by selected provider (`getModelsForProvider`).
2. Picks a matching quality tier model when switching providers (`pickModelForProvider`).
3. Aggregates starter workloads (`aggregateOptimizationResults`) with zero double-counting across the 5 levers.
4. Sets `isLowSavings = true` when total monthly savings are under `$50/mo`.
5. Formats the clipboard plain-text summary (`buildPlainTextReport`).
