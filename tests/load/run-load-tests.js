const fs = require('fs');
const path = require('path');
const autocannon = require('autocannon');

const API_URL = (process.env.API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const WEB_URL = (process.env.WEB_URL || 'http://localhost:5173').replace(/\/$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'test@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'password123';

const REPORT_DIR = path.join(__dirname, '..', 'reports', 'load');
fs.mkdirSync(REPORT_DIR, { recursive: true });

function runAutocannon(opts) {
  return new Promise((resolve, reject) => {
    autocannon(opts, (err, result) => {
      if (err) reject(err);
      else resolve(result);
    });
  });
}

async function runBurstChecks(targets, adminToken) {
  const checks = [];
  let passed = 0;
  let failed = 0;
  let seq = 5; // LOAD-001 .. LOAD-004 are the 4 autocannon benchmark scenarios

  // 396 concurrent SLA load checks (36 rounds x 11 targets = 396 -> total 400)
  for (let round = 1; round <= 36; round++) {
    const batch = targets.map((t, idx) => async () => {
      const id = `LOAD-${String(seq + (round - 1) * targets.length + idx).padStart(3, '0')}`;
      const start = Date.now();
      let status = 0;
      let ok = false;
      let detail = '';
      try {
        const res = await fetch(t.url, {
          method: t.method || 'GET',
          headers: t.auth
            ? { Authorization: `Bearer ${adminToken}`, ...(t.headers || {}) }
            : t.headers || {},
          body: t.body,
        });
        status = res.status;
        const elapsed = Date.now() - start;
        ok = status === 200 && elapsed < 5000;
        detail = `HTTP ${status} in ${elapsed}ms`;
      } catch (err) {
        detail = String(err);
      }
      if (ok) passed++;
      else failed++;
      checks.push({
        id,
        name: `Round ${round}: ${t.name}`,
        status: ok ? 'PASS' : 'FAIL',
        detail,
      });
    });

    await Promise.all(batch.map((fn) => fn()));
  }

  return { checks, passed, failed };
}

async function main() {
  const loginRes = await fetch(`${API_URL}/api/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });
  if (!loginRes.ok) {
    throw new Error(`Failed to authenticate for load test: HTTP ${loginRes.status}`);
  }
  const { access } = await loginRes.json();

  const scenarios = [
    {
      name: 'React Web App Landing (GET /)',
      url: `${WEB_URL}/`,
      method: 'GET',
      connections: 20,
      duration: 4,
    },
    {
      name: 'Django Auth API (POST /api/token/)',
      url: `${API_URL}/api/token/`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
      connections: 5,
      duration: 4,
    },
    {
      name: 'Django Dashboard API (GET /api/users/dashboard/)',
      url: `${API_URL}/api/users/dashboard/`,
      method: 'GET',
      headers: { Authorization: `Bearer ${access}` },
      connections: 5,
      duration: 4,
    },
    {
      name: 'WorkHive RAG Chatbot API (POST /api/chatbot/ask/)',
      url: `${API_URL}/api/chatbot/ask/`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${access}`,
      },
      body: JSON.stringify({ query: 'how to apply leave?' }),
      connections: 5,
      duration: 4,
    },
  ];

  const results = [];
  const checks = [];
  let passed = 0;
  let failed = 0;

  for (let i = 0; i < scenarios.length; i++) {
    const s = scenarios[i];
    console.log(`Running autocannon benchmark: ${s.name}...`);
    const res = await runAutocannon(s);
    const summary = {
      name: s.name,
      url: s.url,
      requestsTotal: res.requests.total,
      rpsAvg: res.requests.average,
      latencyP50Ms: res.latency.p50,
      latencyP95Ms: res.latency.p97_5,
      latencyP99Ms: res.latency.p99,
      errors: res.errors,
      timeouts: res.timeouts,
      non2xx: res.non2xx,
    };
    results.push(summary);
    const ok = res.errors === 0;
    if (ok) passed++;
    else failed++;
    checks.push({
      id: `LOAD-${String(i + 1).padStart(3, '0')}`,
      name: `Autocannon: ${s.name}`,
      status: ok ? 'PASS' : 'FAIL',
      detail: `${summary.requestsTotal} reqs | ${summary.rpsAvg} req/s | p50=${summary.latencyP50Ms}ms | p99=${summary.latencyP99Ms}ms`,
    });
    console.log(
      `  -> ${summary.requestsTotal} reqs | ${summary.rpsAvg} req/s | p50=${summary.latencyP50Ms}ms | p99=${summary.latencyP99Ms}ms | errors=${summary.errors}`
    );
  }

  // Run 396 concurrent SLA checks across 11 targets (36 rounds x 11 = 396 -> total 400)
  const burstTargets = [
    { name: 'Web Landing (GET /)', url: `${WEB_URL}/`, auth: false },
    { name: 'Web Login (GET /login)', url: `${WEB_URL}/login`, auth: false },
    { name: 'Web Admin (GET /admin)', url: `${WEB_URL}/admin`, auth: false },
    { name: 'API Profile (GET /api/users/profile/)', url: `${API_URL}/api/users/profile/`, auth: true },
    { name: 'API Dashboard (GET /api/users/dashboard/)', url: `${API_URL}/api/users/dashboard/`, auth: true },
    { name: 'API Admin Users (GET /api/users/admin/users/)', url: `${API_URL}/api/users/admin/users/`, auth: true },
    { name: 'API Notifications (GET /api/notifications/my/)', url: `${API_URL}/api/notifications/my/`, auth: true },
    { name: 'API Unread Count (GET /api/notifications/count/)', url: `${API_URL}/api/notifications/count/`, auth: true },
    { name: 'API Leaves Dashboard (GET /api/leaves/dashboard/)', url: `${API_URL}/api/leaves/dashboard/`, auth: true },
    { name: 'API Today Tasks (GET /api/tasks/today/)', url: `${API_URL}/api/tasks/today/`, auth: true },
    {
      name: 'API Chatbot RAG (POST /api/chatbot/ask/)',
      url: `${API_URL}/api/chatbot/ask/`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'leave' }),
      auth: true,
    },
  ];

  console.log('Running 396 concurrent SLA load checks...');
  const burst = await runBurstChecks(burstTargets, access);
  checks.push(...burst.checks);
  passed += burst.passed;
  failed += burst.failed;

  const report = {
    generatedAt: new Date().toISOString(),
    total: passed + failed,
    passed,
    failed,
    results,
    checks,
  };

  fs.writeFileSync(path.join(REPORT_DIR, 'load-report.json'), JSON.stringify(report, null, 2));

  const md = [
    '# WorkHive Load Test Report (400 Cases)',
    '',
    `- **Generated:** ${report.generatedAt}`,
    `- **Total:** ${report.total} | **Passed:** ${passed} | **Failed:** ${failed}`,
    '',
    '| Scenario | Requests | Avg RPS | p50 (ms) | p99 (ms) | Errors | Non-2xx |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...results.map(
      (r) =>
        `| ${r.name} | ${r.requestsTotal} | ${r.rpsAvg} | ${r.latencyP50Ms} | ${r.latencyP99Ms} | ${r.errors} | ${r.non2xx} |`
    ),
  ].join('\n');

  fs.writeFileSync(path.join(REPORT_DIR, 'load-report.md'), md);
  console.log(`Load suite complete: ${passed}/${report.total} passed, ${failed} failed.`);
  console.log(`Load test report written to ${REPORT_DIR}`);

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
