// =============================================================================
// SOAK TEST (Endurance Test)
// =============================================================================
// Runs at moderate load for a long time (5 minutes).
// Purpose: find memory leaks, connection pool exhaustion, or slow degradation
//          that only appear after sustained traffic.
// Run:     npm run test:soak
// =============================================================================

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { createReport } from './utils/report.js';
export const handleSummary = createReport('soak-test');

const BASE_URL = 'http://localhost:3000';

const getDuration = new Trend('get_duration', true);
const postDuration = new Trend('post_duration', true);
const putDuration = new Trend('put_duration', true);
const deleteDuration = new Trend('delete_duration', true);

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

// Soak profile — moderate load for 5 minutes:
//   0s–30s:   ramp to 5 VUs
//   30s–270s: hold at 5 VUs (4 minutes steady state)
//   270s–300s: ramp down
export const options = {
  stages: [
    { duration: '30s', target: 5 },
    { duration: '4m', target: 5 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<1500'],
    http_req_failed: ['rate<0.02'],
  },
};

export default function () {
  const user = users[Math.floor(Math.random() * users.length)];

  const getRes = http.get(`${BASE_URL}/users/${user.id}`);
  getDuration.add(getRes.timings.duration);
  check(getRes, { 'GET 200': (r) => r.status === 200 });

  const payload = JSON.stringify({ name: user.name, job: user.job });
  const postRes = http.post(`${BASE_URL}/users`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  postDuration.add(postRes.timings.duration);
  check(postRes, { 'POST 201': (r) => r.status === 201 });

  const putPayload = JSON.stringify({ name: user.name, job: 'Senior ' + user.job });
  const putRes = http.put(`${BASE_URL}/users/${user.id}`, putPayload, {
    headers: { 'Content-Type': 'application/json' },
  });
  putDuration.add(putRes.timings.duration);
  check(putRes, { 'PUT 200': (r) => r.status === 200 });

  const deleteRes = http.del(`${BASE_URL}/users/${user.id}`);
  deleteDuration.add(deleteRes.timings.duration);
  check(deleteRes, { 'DELETE 200': (r) => r.status === 200 });

  sleep(1);
}
