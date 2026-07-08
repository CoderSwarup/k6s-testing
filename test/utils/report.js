// =============================================================================
// SHARED REPORT UTILITY
// =============================================================================
// Creates a handleSummary function that generates a named HTML report.
//
// Usage in your test file:
//   import { createReport } from './utils/report.js';
//   export const handleSummary = createReport('load-test');
//
// After the run, the report saves to: reports/<name>-report.html
// =============================================================================

import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/main/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.3/index.js';

export function createReport(name) {
  return function handleSummary(data) {
    return {
      [`reports/${name}-report.html`]: htmlReport(data, { title: `k6 ${name} Report` }),
      stdout: textSummary(data, { indent: ' ', enableColors: true }),
    };
  };
}
