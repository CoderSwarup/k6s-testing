# k6 Practice Load Test

A beginner-friendly load testing script for learning k6 fundamentals. It tests the free public API at [jsonplaceholder.typicode.com](https://jsonplaceholder.typicode.com) — no API key or account needed.

## What This Test Does

This script simulates **10 virtual users** hitting the jsonplaceholder API simultaneously for **1 minute**. Each virtual user performs four operations in a loop:

1. **GET** `/users/{id}` — Fetch a user's profile
2. **POST** `/users` — Create a new user
3. **PUT** `/users/{id}` — Update an existing user
4. **DELETE** `/users/{id}` — Delete a user

The test ramps up gradually, holds steady, then ramps back down — mimicking how real traffic increases and decreases.

## How to Run

### Basic run (console output only)

```bash
k6 run practice-test.js
```

### With live web dashboard (real-time charts in your browser)

```bash
K6_WEB_DASHBOARD=true k6 run practice-test.js
```

This opens a local web UI at `http://127.0.0.1:5665` with live charts showing response times, VU count, and error rates in real time.

### Export HTML report (saved as `report.html`)

```bash
k6 run --out json=results.json practice-test.js
```

After the run completes, open `report.html` in your browser for a visual summary with charts and tables.

## What to Look For in the Results

### Key Metrics

| Metric | What It Means | Good Target |
|---|---|---|
| `http_req_duration` (p(95)) | 95% of requests finished in this time | < 1000ms |
| `http_req_failed` | Percentage of requests that returned errors | < 1% |
| `http_reqs` | Total requests made per second (throughput) | Higher = better |
| `iterations` | How many complete cycles all VUs executed | More = more load |

### Per-Endpoint Trends

The script tracks response time separately for each HTTP method:

- `get_user_duration` — How fast the GET endpoint responds
- `create_user_duration` — How fast the POST endpoint responds
- `update_user_duration` — How fast the PUT endpoint responds
- `delete_user_duration` — How fast the DELETE endpoint responds

If one endpoint is consistently slower, that's where you'd investigate first in a real application.

### When Things Might Degrade

- **High p(95) response time**: The server is struggling under load — requests are queuing up.
- **Error rate above 1%**: The server is rejecting requests or timing out.
- **Response times climbing during steady state**: The server can't sustain the load and is falling behind.
- **DELETE returning 200 instead of 204**: jsonplaceholder returns 200 for DELETE (not 204 No Content) — this is expected behavior for this demo API.

## Customization

- **Change the load**: Edit the `stages` array in `options` to adjust VU count and duration.
- **Adjust thresholds**: Modify the `thresholds` object to change pass/fail criteria.
- **Add more users**: Edit the `users` array in the `SharedArray` to add more test data.
- **Change the API URL**: Update the `BASE_URL` constant to point at your own API.
