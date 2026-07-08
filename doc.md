# k6 Testing Guide — When to Use What

## Test Types at a Glance

| Test | VUs | Duration | When to Run | What It Tells You |
|------|-----|----------|-------------|-------------------|
| **Smoke** | 1 | 10s | Before anything else | "Is my server alive and responding correctly?" |
| **Load** | 10 | ~2 min | Daily / before deploy | "Can my server handle normal traffic?" |
| **Spike** | 5→50 | ~1.5 min | Before promotions / launches | "What happens when traffic suddenly surges?" |
| **Stress** | 10→50 | ~1.5 min | Capacity planning | "How much traffic before my server breaks?" |
| **Soak** | 5 | 5 min | Before production release | "Does my server degrade over hours of sustained traffic?" |

---

## Smoke Test

**Command:** `npm run test:smoke`

**What it does:** Runs 1 virtual user for 10 seconds. Hits every endpoint once.

**When to use:**
- First thing in the morning before starting work
- After deploying code changes
- When setting up the test environment for the first time
- After fixing a bug to verify the fix works

**What it catches:**
- Server is down or not responding
- Endpoint URLs are wrong
- Authentication issues
- Basic functionality is broken

**Real-world analogy:** Like checking if your car starts before driving to work.

---

## Load Test

**Command:** `npm run test:load`

**What it does:** Ramps up to 10 virtual users, holds for 1 minute, ramps down.

**When to use:**
- Before every production deploy
- After code changes that might affect performance
- Weekly as a regression check
- When users report slowness

**What it catches:**
- Response times under normal traffic
- Error rates that only appear with multiple users
- Database connection pool issues
- Memory leaks that show up quickly

**Real-world analogy:** Like test-driving your car on the highway during normal traffic.

---

## Spike Test

**Command:** `npm run test:spike`

**What it does:** Normal load (5 VUs) → sudden burst to 50 VUs → back to normal.

**When to use:**
- Before Black Friday / flash sales
- Before product launches or marketing campaigns
- Before live events (webinars, concerts, ticket drops)
- When expecting sudden traffic from social media

**What it catches:**
- Server crash under sudden load
- Recovery time after a spike
- Auto-scaling behavior (if configured)
- Rate limiting effectiveness

**Real-world analogy:** Like testing if your car can handle sudden hard braking and acceleration.

---

## Stress Test

**Command:** `npm run test:stress`

**What it does:** Gradually increases from 10 to 50 VUs until the server struggles.

**When to use:**
- When planning for growth (expecting 2x, 5x more users)
- When upgrading infrastructure
- When evaluating if you need more servers
- Before major business events

**What it catches:**
- Maximum concurrent users your server can handle
- The breaking point where errors spike
- Which endpoint fails first
- Whether you need to add more servers

**Real-world analogy:** Like revving your engine to find the redline.

---

## Soak Test (Endurance)

**Command:** `npm run test:soak`

**What it does:** Runs at moderate load (5 VUs) for 5 minutes straight.

**When to use:**
- Before production release (final check)
- When investigating memory leaks
- When users report issues "after a few hours"
- After optimizing database queries

**What it catches:**
- Memory leaks (response times creep up over time)
- Connection pool exhaustion
- Disk space issues (logs, temp files)
- Database query performance degradation
- Garbage collection pauses

**Real-world analogy:** Like driving your car for 5 hours on the highway to check for overheating.

---

## How to Read the Results

### Key Numbers to Watch

| Metric | Good | Warning | Bad |
|--------|------|---------|-----|
| `http_req_duration` p(95) | < 500ms | 500ms–1000ms | > 1000ms |
| `http_req_failed` rate | < 1% | 1%–5% | > 5% |
| `http_reqs` (throughput) | Higher = better | Depends on server | Dropping = problem |

### What Each Metric Means

- **p(95) response time**: 95% of requests finished faster than this number. If p(95) is 800ms, it means 19 out of 20 requests were faster than 800ms.
- **Error rate**: Percentage of requests that returned errors (4xx, 5xx, or timed out).
- **Throughput**: How many requests per second your server handles. Higher = more capacity.

### When Things Go Wrong

**High response times:**
- Check database queries (are they indexed?)
- Check if server is running out of memory
- Check network latency between services

**High error rates:**
- Check server logs for exceptions
- Check if connection pool is exhausted
- Check if rate limiting is too aggressive

**Degradation over time (soak test):**
- Memory leak in application code
- Database connections not being released
- Log files filling up disk
- Cache becoming stale

---

## Quick Reference

```bash
# Start server first
npm run server

# Then run tests
npm run test:smoke     # 10 seconds - is it alive?
npm run test:load      # 2 minutes - normal traffic
npm run test:spike     # 1.5 minutes - sudden burst
npm run test:stress    # 1.5 minutes - find breaking point
npm run test:soak      # 5 minutes - endurance

# With live dashboard
K6_WEB_DASHBOARD=true npm run test:load

# Run all tests
npm run test:all
```

---

## When to Use Each Test in a Real Project

### Daily Development
1. Run **smoke test** after every code change
2. Run **load test** before pushing to main branch

### Before Deploy
1. Run **smoke test** to verify nothing is broken
2. Run **load test** to verify performance is acceptable
3. Run **spike test** if expecting traffic surge after deploy

### Before Major Event
1. Run **load test** to establish baseline
2. Run **spike test** to verify you can handle the surge
3. Run **stress test** to know your limits
4. Run **soak test** to ensure long-term stability

### After Performance Issue Reported
1. Run **soak test** to reproduce degradation
2. Run **stress test** to find the breaking point
3. Run **load test** with your changes to verify fix
