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

async function main() {
  // Obtain JWT token for authenticated API load tests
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
      duration: 5,
    },
    {
      name: 'Django Auth API (POST /api/token/)',
      url: `${API_URL}/api/token/`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
      connections: 15,
      duration: 5,
    },
    {
      name: 'Django Dashboard API (GET /api/users/dashboard/)',
      url: `${API_URL}/api/users/dashboard/`,
      method: 'GET',
      headers: { Authorization: `Bearer ${access}` },
      connections: 20,
      duration: 5,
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
      connections: 20,
      duration: 5,
    },
  ];

  const results = [];
  for (const s of scenarios) {
    console.log(`Running load test: ${s.name}...`);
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
    console.log(
      `  -> ${summary.requestsTotal} reqs | ${summary.rpsAvg} req/s | p50=${summary.latencyP50Ms}ms | p99=${summary.latencyP99Ms}ms | errors=${summary.errors}`
    );
  }

  const report = {
    generatedAt: new Date().toISOString(),
    results,
  };

  fs.writeFileSync(path.join(REPORT_DIR, 'load-report.json'), JSON.stringify(report, null, 2));

  const md = [
    '# WorkHive Load Test Report',
    '',
    `- **Generated:** ${report.generatedAt}`,
    '',
    '| Scenario | Requests | Avg RPS | p50 (ms) | p99 (ms) | Errors | Non-2xx |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...results.map(
      (r) =>
        `| ${r.name} | ${r.requestsTotal} | ${r.rpsAvg} | ${r.latencyP50Ms} | ${r.latencyP99Ms} | ${r.errors} | ${r.non2xx} |`
    ),
  ].join('\n');

  fs.writeFileSync(path.join(REPORT_DIR, 'load-report.md'), md);
  console.log(`\nLoad test report written to ${REPORT_DIR}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
