// =============================================================================
// SMOKE TEST
// =============================================================================
// The simplest test — runs 1 VU for 10 seconds.
// Purpose: verify the server is up and endpoints respond correctly.
// Run:     npm run test:smoke
// =============================================================================

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { createReport } from './utils/report.js';
export const handleSummary = createReport('smoke-test');

const BASE_URL = 'http://localhost:3000';

// Custom metrics to track per-endpoint response times
const getDuration = new Trend('get_duration', true);
const postDuration = new Trend('post_duration', true);
const putDuration = new Trend('put_duration', true);
const deleteDuration = new Trend('delete_duration', true);

// Minimal options — 1 VU, 10 seconds
export const options = {
  vus: 1,
  duration: '10s',
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  // GET a user
  const getRes = http.get(`${BASE_URL}/users/1`);
  getDuration.add(getRes.timings.duration);
  check(getRes, {
    'GET status is 200': (r) => r.status === 200,
  });

  // POST a user
  const payload = JSON.stringify({ name: 'Test User', job: 'Tester' });
  const postRes = http.post(`${BASE_URL}/users`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  postDuration.add(postRes.timings.duration);
  check(postRes, {
    'POST status is 201': (r) => r.status === 201,
  });

  // PUT a user
  const putPayload = JSON.stringify({ name: 'Updated User', job: 'Senior Tester' });
  const putRes = http.put(`${BASE_URL}/users/1`, putPayload, {
    headers: { 'Content-Type': 'application/json' },
  });
  putDuration.add(putRes.timings.duration);
  check(putRes, {
    'PUT status is 200': (r) => r.status === 200,
  });

  // DELETE a user
  const deleteRes = http.del(`${BASE_URL}/users/10`);
  deleteDuration.add(deleteRes.timings.duration);
  check(deleteRes, {
    'DELETE status is 200': (r) => r.status === 200,
  });

  sleep(1);
}
