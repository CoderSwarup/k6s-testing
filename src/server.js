// =============================================================================
// LOCAL TEST SERVER — CRUD API for Users
// =============================================================================
// A simple Node.js server with full CRUD endpoints. No dependencies needed.
//
// Start:  node src/server.js
// Health: curl http://localhost:3000/health
// =============================================================================

const http = require('http');

// In-memory data store
let users = [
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

let nextId = 11;

// Parse JSON body from request
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(e);
      }
    });
  });
}

// Send JSON response with CORS headers
function send(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

// Color codes for terminal output
const COLORS = {
  GET: '\x1b[36m',    // cyan
  POST: '\x1b[32m',   // green
  PUT: '\x1b[33m',    // yellow
  DELETE: '\x1b[31m', // red
  RESET: '\x1b[0m',
};

// Log each request with method, path, status, and duration
function logRequest(method, path, statusCode, duration) {
  const color = COLORS[method] || '';
  const reset = COLORS.RESET;
  const status = statusCode < 400 ? '\x1b[32m' + statusCode + reset : '\x1b[31m' + statusCode + reset;
  console.log(`  ${color}${method}${reset} ${path} → ${status} (${duration}ms)`);
}

// Simulate realistic server latency — mostly fast, sometimes slow
function delay() {
  const rand = Math.random();
  if (rand < 0.80) {
    // 80% of requests: fast (1-20ms)
    return new Promise((r) => setTimeout(r, Math.random() * 20));
  } else if (rand < 0.95) {
    // 15% of requests: slow (50-150ms)
    return new Promise((r) => setTimeout(r, 50 + Math.random() * 100));
  } else {
    // 5% of requests: lag spike (200-500ms)
    return new Promise((r) => setTimeout(r, 200 + Math.random() * 300));
  }
}

// Route handler
async function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;
  const method = req.method;
  const start = Date.now();

  // Log after response is sent
  res.on('finish', () => {
    const duration = Date.now() - start;
    logRequest(method, path, res.statusCode, duration);
  });

  if (method === 'OPTIONS') {
    send(res, 204, {});
    return;
  }

  await delay();

  // GET /users/:id
  if (method === 'GET' && path.match(/^\/users\/\d+$/)) {
    const id = parseInt(path.split('/')[2]);
    const user = users.find((u) => u.id === id);
    return user ? send(res, 200, user) : send(res, 404, { error: 'Not found' });
  }

  // GET /users
  if (method === 'GET' && path === '/users') {
    return send(res, 200, users);
  }

  // POST /users
  if (method === 'POST' && path === '/users') {
    const body = await parseBody(req);
    const newUser = { id: nextId++, name: body.name || 'Unknown', job: body.job || 'Unknown' };
    users.push(newUser);
    return send(res, 201, newUser);
  }

  // PUT /users/:id
  if (method === 'PUT' && path.match(/^\/users\/\d+$/)) {
    const id = parseInt(path.split('/')[2]);
    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) return send(res, 404, { error: 'Not found' });
    const body = await parseBody(req);
    users[idx] = { ...users[idx], ...body };
    return send(res, 200, users[idx]);
  }

  // DELETE /users/:id
  // Randomly succeeds (70%) or fails (30%) to simulate real-world behavior
  if (method === 'DELETE' && path.match(/^\/users\/\d+$/)) {
    if (Math.random() < 0.70) {
      const id = parseInt(path.split('/')[2]);
      const idx = users.findIndex((u) => u.id === id);
      if (idx !== -1) users.splice(idx, 1);
      return send(res, 200, { message: 'Deleted' });
    } else {
      return send(res, 404, { error: 'Not found' });
    }
  }

  // GET /health
  if (method === 'GET' && path === '/health') {
    return send(res, 200, { status: 'ok', users: users.length });
  }

  send(res, 404, { error: 'Route not found' });
}

const PORT = 3000;
const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  console.log(`\n  Server running at http://localhost:${PORT}`);
  console.log(`  Endpoints:`);
  console.log(`    GET    /health`);
  console.log(`    GET    /users`);
  console.log(`    GET    /users/:id`);
  console.log(`    POST   /users`);
  console.log(`    PUT    /users/:id`);
  console.log(`    DELETE /users/:id`);
  console.log(`\n  Waiting for requests...\n`);
});
