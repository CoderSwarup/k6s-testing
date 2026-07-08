// =============================================================================
// LOAD TEST
// =============================================================================
// Simulates normal traffic: ramp up → hold steady → ramp down.
// Purpose: see how your server handles expected production load.
// Run:     npm run test:load
// =============================================================================

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { createReport } from './utils/report.js';
export const handleSummary = createReport('load-test');

const BASE_URL = 'http://localhost:3000';

const getDuration = new Trend('get_duration', true);
const postDuration = new Trend('post_duration', true);
const putDuration = new Trend('put_duration', true);
const deleteDuration = new Trend('delete_duration', true);

// Test data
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

// Staged load profile:
//   0s–30s:   ramp up to 10 VUs
//   30s–90s:  hold at 10 VUs (steady state)
//   90s–105s: ramp down to 0
export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 10 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.01'],
  },
};

export default function () {
  const user = users[Math.floor(Math.random() * users.length)];

  // GET
  const getRes = http.get(`${BASE_URL}/users/${user.id}`);
  getDuration.add(getRes.timings.duration);
  check(getRes, { 'GET 200': (r) => r.status === 200 });

  // POST
  const payload = JSON.stringify({ name: user.name, job: user.job });
  const postRes = http.post(`${BASE_URL}/users`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  postDuration.add(postRes.timings.duration);
  check(postRes, { 'POST 201': (r) => r.status === 201 });

  // PUT
  const putPayload = JSON.stringify({ name: user.name, job: 'Senior ' + user.job });
  const putRes = http.put(`${BASE_URL}/users/${user.id}`, putPayload, {
    headers: { 'Content-Type': 'application/json' },
  });
  putDuration.add(putRes.timings.duration);
  check(putRes, { 'PUT 200': (r) => r.status === 200 });

  // DELETE
  const deleteRes = http.del(`${BASE_URL}/users/${user.id}`);
  deleteDuration.add(deleteRes.timings.duration);
  check(deleteRes, { 'DELETE 200': (r) => r.status === 200 });

  sleep(1);
}
