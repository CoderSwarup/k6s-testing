# k6 Load Testing Suite

A complete k6 testing project with a local Node.js server and 5 types of performance tests.

## Project Structure

```
├── src/
│   └── server.js              # Local CRUD API (no dependencies)
├── test/
│   ├── utils/
│   │   └── report.js          # Shared HTML report generator
│   ├── smoke-test.js          # Quick sanity check (1 VU, 10s)
│   ├── load-test.js           # Normal traffic simulation (10 VUs, ~2 min)
│   ├── spike-test.js          # Sudden traffic burst (5→50 VUs)
│   ├── stress-test.js         # Find the breaking point (up to 50 VUs)
│   └── soak-test.js           # Long-duration endurance test (5 VUs, 5 min)
├── reports/                   # Auto-generated HTML reports land here
├── practice-test/             # Your beginner practice test (untouched)
├── package.json
└── README.md
```

## Quick Start

**1. Start the server** (Terminal 1):

```bash
npm run server
```

You'll see:
```
Server running at http://localhost:3000
Endpoints:
  GET    /health
  GET    /users
  GET    /users/:id
  POST   /users
  PUT    /users/:id
  DELETE /users/:id
```

**2. Run a test** (Terminal 2):

```bash
npm run test:smoke    # Quick check — is the server alive?
npm run test:load     # Normal traffic — how does it perform?
npm run test:spike    # Sudden burst — can it handle flashes?
npm run test:stress   # Push until it breaks
npm run test:soak     # Endurance — does it degrade over time?
```

**3. Open the report** after any test finishes:

```bash
open reports/load-test-report.html
```

## Test Types Explained

| Test | VUs | Duration | Purpose |
|------|-----|----------|---------|
| **Smoke** | 1 | 10s | Verify endpoints work |
| **Load** | 10 | ~2 min | Normal expected traffic |
| **Spike** | 5→50 | ~1.5 min | Sudden surge handling |
| **Stress** | 10→50 | ~1.5 min | Find breaking point |
| **Soak** | 5 | 5 min | Long-term stability |

## HTML Reports

Every test auto-generates a report in the `reports/` folder:

```
reports/
├── smoke-test-report.html
├── load-test-report.html
├── spike-test-report.html
├── stress-test-report.html
└── soak-test-report.html
```

Reports are created by `test/utils/report.js`. To add reports to new tests:

```js
import { createReport } from './utils/report.js';
export const handleSummary = createReport('my-test-name');
```

## Run with Live Dashboard

```bash
K6_WEB_DASHBOARD=true npm run test:load
```

Opens `http://127.0.0.1:5665` with real-time charts while the test runs.

## Run All Tests in Sequence

```bash
npm run test:all
```

## What to Look For in Results

- **Response time (p95)**: Should stay under 1s for load/spike tests
- **Error rate**: Should stay under 1% for normal load
- **Breaking point**: In stress test, watch when errors spike — that's your server limit
- **Degradation**: In soak test, if response times creep up over time, you may have a memory leak
- **Per-endpoint trends**: Check `get_duration`, `post_duration`, `put_duration`, `delete_duration` to see which endpoint is slowest
