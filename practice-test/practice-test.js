// =============================================================================
// K6 PRACTICE LOAD TEST
// =============================================================================
// This script tests the free public API at https://jsonplaceholder.typicode.com
// It covers the four basic HTTP methods: GET, POST, PUT, DELETE
// No API key required — this API is open and free for practice.
//
// To run:  k6 run practice-test.js
// =============================================================================

// -----------------------------------------------------------------------------
// IMPORTS
// -----------------------------------------------------------------------------
// import http: the built-in k6 HTTP client for making requests
// import check: used to assert things about responses (like status codes)
// import sleep: pauses execution between iterations to mimic real users
// import Trend: a metric type that tracks distributions (like response times)
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';

// -----------------------------------------------------------------------------
// CUSTOM METRICS
// -----------------------------------------------------------------------------
// Trend metrics let us track response time distributions per endpoint.
// This way, in the final report, we can see which endpoint is slowest.
const getDuration = new Trend('get_user_duration', true);
const postDuration = new Trend('create_user_duration', true);
const putDuration = new Trend('update_user_duration', true);
const deleteDuration = new Trend('delete_user_duration', true);

// -----------------------------------------------------------------------------
// TEST DATA — FAKE USERS
// -----------------------------------------------------------------------------
// TEST DATA — FAKE USERS
// Each VU picks a random element per iteration, so different VUs test with
// different user data. We define 10 hardcoded fake users (id, name, job).
const users = [
  { id: 1, name: 'Alice Johnson', job: 'Software Engineer' },
  { id: 2, name: 'Bob Smith', job: 'Product Manager' },
  { id: 3, name: 'Carol White', job: 'UX Designer' },
  { id: 4, name: 'David Brown', job: 'DevOps Engineer' },
  { id: 5, name: 'Eva Martinez', job: 'Data Scientist' },
  { id: 6, name: 'Frank Wilson', job: 'Backend Developer' },
  { id: 7, name: 'Grace Lee', job: 'Frontend Developer' },
  { id: 8, name: 'Henry Taylor', job: 'QA Engineer' },
  { id: 9, name: 'Ivy Chen', job: 'Scrum Master' },
  { id: 10, name: 'Jack Davis', job: 'Tech Lead' },
];

// -----------------------------------------------------------------------------
// TEST OPTIONS — LOAD PROFILE & THRESHOLDS
// -----------------------------------------------------------------------------
// This defines how the load is applied over time:
//   - "ramp-up":   0s–30s  → gradually increase to 10 virtual users
//   - "steady":    30s–90s → hold at 10 VUs for 1 minute
//   - "ramp-down": 90s–105s → scale back down to 0
//
// Thresholds are pass/fail criteria. If they're breached, k6 exits with code 1.
//   - p(95) < 1000: 95% of requests must complete in under 1 second
//   - http_req_failed < 0.01: error rate must stay below 1%
export const options = {
  stages: [
    { duration: '30s', target: 10 },  // ramp up
    { duration: '1m', target: 10 },   // steady state
    { duration: '15s', target: 0 },   // ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],  // 95% of all requests under 1s
    http_req_failed: ['rate<0.01'],     // error rate under 1%
  },
};

// -----------------------------------------------------------------------------
// BASE URL
// -----------------------------------------------------------------------------
const BASE_URL = 'https://jsonplaceholder.typicode.com';

// -----------------------------------------------------------------------------
// DEFAULT FUNCTION — MAIN TEST LOGIC
// -----------------------------------------------------------------------------
// k6 calls this function once per iteration per VU.
// Each iteration performs all 4 CRUD operations, then sleeps 1 second.
export default function () {
  // Pick a random user from our SharedArray for this iteration
  const user = users[Math.floor(Math.random() * users.length)];

  // ---------------------------------------------------------------------------
  // 1. GET — Fetch a user
  // ---------------------------------------------------------------------------
  // jsonplaceholder has users 1–10. Our SharedArray IDs map directly.
  const getRes = http.get(`${BASE_URL}/users/${user.id}`);
  getDuration.add(getRes.timings.duration);
  check(getRes, {
    'GET status is 200': (r) => r.status === 200,
    'GET response time < 500ms': (r) => r.timings.duration < 500,
  });

  // ---------------------------------------------------------------------------
  // 2. POST — Create a new user
  // ---------------------------------------------------------------------------
  // jsonplaceholder accepts any JSON body and echoes it back.
  const payload = JSON.stringify({
    name: user.name,
    job: user.job,
  });
  const postRes = http.post(`${BASE_URL}/users`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  postDuration.add(postRes.timings.duration);
  check(postRes, {
    'POST status is 201': (r) => r.status === 201,
    'POST response has name field': (r) => {
      const body = JSON.parse(r.body);
      return body.name !== undefined;
    },
  });

  // ---------------------------------------------------------------------------
  // 3. PUT — Update a user
  // ---------------------------------------------------------------------------
  // We update the same user we fetched, giving them a new job title.
  const putPayload = JSON.stringify({
    name: user.name,
    job: 'Senior ' + user.job,
  });
  const putRes = http.put(`${BASE_URL}/users/${user.id}`, putPayload, {
    headers: { 'Content-Type': 'application/json' },
  });
  putDuration.add(putRes.timings.duration);
  check(putRes, {
    'PUT status is 200': (r) => r.status === 200,
    'PUT response time < 500ms': (r) => r.timings.duration < 500,
  });

  // ---------------------------------------------------------------------------
  // 4. DELETE — Remove a user
  // ---------------------------------------------------------------------------
  // jsonplaceholder returns 200 for DELETE (simulates a successful removal).
  const deleteRes = http.del(`${BASE_URL}/users/${user.id}`);
  deleteDuration.add(deleteRes.timings.duration);
  check(deleteRes, {
    'DELETE status is 200': (r) => r.status === 200,
  });

  // ---------------------------------------------------------------------------
  // SLEEP — Simulate real user think time
  // ---------------------------------------------------------------------------
  // Without this, VUs would hammer the API as fast as possible.
  // 1 second is a realistic pause between actions.
  sleep(1);
}

// -----------------------------------------------------------------------------
// HANDLE SUMMARY — HTML REPORT EXPORT
// -----------------------------------------------------------------------------
// This function runs after all VUs finish. It uses the k6-reporter library
// to generate a visual HTML report you can open in a browser.
//
// The raw JavaScript bundle is fetched from GitHub at runtime.
// The report is saved as "report.html" in the current directory.
import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';

export function handleSummary(data) {
  return {
    'report.html': htmlReport(data, { title: 'k6 Practice Load Test Results' }),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

// textSummary is needed for the console output portion of handleSummary
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.3/index.js';
