const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const REPORTS_ROOT = path.resolve(__dirname, '..', 'reports');
const OUT_DIR = path.join(REPORTS_ROOT, 'master');
fs.mkdirSync(OUT_DIR, { recursive: true });

function readJsonSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function collectMochawesomeTests(suite, parentTitle = '', out = []) {
  if (!suite) return out;
  const currentSuite = suite.title || parentTitle;
  if (Array.isArray(suite.tests)) {
    for (const t of suite.tests) {
      out.push({
        suite: currentSuite,
        title: t.title || '',
        state: t.pass ? 'PASSED' : t.fail ? 'FAILED' : t.pending ? 'SKIPPED' : 'UNKNOWN',
        durationMs: typeof t.duration === 'number' ? t.duration : 0,
        error: t.err && t.err.message ? t.err.message : '',
      });
    }
  }
  if (Array.isArray(suite.suites)) {
    for (const child of suite.suites) {
      collectMochawesomeTests(child, currentSuite, out);
    }
  }
  return out;
}

function extractMochawesomeSummary(json, defaultDesigned) {
  if (!json) {
    return {
      totalDesigned: defaultDesigned,
      executed: 0,
      passed: 0,
      failed: 0,
      skipped: defaultDesigned,
      blocked: 0,
      tests: [],
    };
  }
  const tests = [];
  if (Array.isArray(json.results)) {
    for (const r of json.results) {
      collectMochawesomeTests(r, '', tests);
    }
  }
  const stats = json.stats || {};
  const passed = stats.passes ?? tests.filter((t) => t.state === 'PASSED').length;
  const failed = stats.failures ?? tests.filter((t) => t.state === 'FAILED').length;
  const skipped = stats.pending ?? tests.filter((t) => t.state === 'SKIPPED').length;
  const executed = passed + failed;
  const totalDesigned = stats.tests ?? Math.max(executed + skipped, defaultDesigned);

  return {
    totalDesigned,
    executed,
    passed,
    failed,
    skipped,
    blocked: 0,
    tests,
  };
}

function styleHeaderRow(row) {
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FF212121' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFFFC107' },
    };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFD4D4D8' } },
      bottom: { style: 'thin', color: { argb: 'FFD4D4D8' } },
      left: { style: 'thin', color: { argb: 'FFD4D4D8' } },
      right: { style: 'thin', color: { argb: 'FFD4D4D8' } },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
  });
  row.height = 24;
}

function autoFitColumns(sheet, maxWidth = 60) {
  sheet.columns.forEach((col) => {
    let max = 12;
    col.eachCell({ includeEmpty: true }, (cell) => {
      const len = cell.value ? String(cell.value).length : 0;
      if (len + 3 > max) max = len + 3;
    });
    col.width = Math.min(max, maxWidth);
  });
}

async function main() {
  const webJson = readJsonSafe(path.join(REPORTS_ROOT, 'web-selenium', 'report.json'));
  const androidJson = readJsonSafe(path.join(REPORTS_ROOT, 'android-appium', 'report.json'));
  const secJson = readJsonSafe(path.join(REPORTS_ROOT, 'security', 'vulnerability-report.json'));
  const loadJson = readJsonSafe(path.join(REPORTS_ROOT, 'load', 'load-report.json'));

  const web = extractMochawesomeSummary(webJson, 400);
  const android = extractMochawesomeSummary(androidJson, 400);

  const secFindings = secJson?.findings || [];
  const secPassed = secJson?.passed ?? 0;
  const secFailed = secJson?.failed ?? 0;
  const secTotal = secJson?.total ?? (secFindings.length || 400);

  const loadResults = loadJson?.results || [];
  const loadChecks = loadJson?.checks || [];
  const loadTotal = loadJson?.total ?? (loadChecks.length || loadResults.length || 400);
  const loadPassed = loadJson?.passed ?? loadResults.filter((r) => r.errors === 0).length;
  const loadFailed = loadJson?.failed ?? loadResults.filter((r) => r.errors > 0).length;

  const suites = [
    {
      name: 'Appium (Android)',
      total: android.totalDesigned,
      executed: android.executed,
      passed: android.passed,
      failed: android.failed,
      blocked: android.blocked,
      skipped: android.skipped,
    },
    {
      name: 'Selenium (Web)',
      total: web.totalDesigned,
      executed: web.executed,
      passed: web.passed,
      failed: web.failed,
      blocked: web.blocked,
      skipped: web.skipped,
    },
    {
      name: 'Security (Vulnerability)',
      total: secTotal,
      executed: secPassed + secFailed,
      passed: secPassed,
      failed: secFailed,
      blocked: 0,
      skipped: Math.max(0, secTotal - (secPassed + secFailed)),
    },
    {
      name: 'Load (Autocannon)',
      total: loadTotal,
      executed: loadPassed + loadFailed,
      passed: loadPassed,
      failed: loadFailed,
      blocked: 0,
      skipped: Math.max(0, loadTotal - (loadPassed + loadFailed)),
    },
  ];

  const totalDesigned = suites.reduce((s, x) => s + x.total, 0);
  const totalExecuted = suites.reduce((s, x) => s + x.executed, 0);
  const totalPassed = suites.reduce((s, x) => s + x.passed, 0);
  const totalFailed = suites.reduce((s, x) => s + x.failed, 0);
  const totalBlocked = suites.reduce((s, x) => s + x.blocked, 0);
  const totalSkipped = suites.reduce((s, x) => s + x.skipped, 0);
  const passRate = totalExecuted > 0 ? ((totalPassed / totalExecuted) * 100).toFixed(2) : '0.00';

  // Build Excel Workbook
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'WorkHive CI/CD';
  workbook.created = new Date();

  // Sheet 1: Summary
  const summarySheet = workbook.addWorksheet('Summary');
  summarySheet.addRow(['WorkHive — Master Test Report']).font = { bold: true, size: 14 };
  summarySheet.addRow([`Generated: ${new Date().toISOString()}`]);
  summarySheet.addRow([]);

  styleHeaderRow(summarySheet.addRow(['Metric', 'Value']));
  summarySheet.addRow(['Total Unique Designed', totalDesigned]);
  summarySheet.addRow(['Executed', totalExecuted]);
  summarySheet.addRow(['Passed', totalPassed]);
  summarySheet.addRow(['Failed', totalFailed]);
  summarySheet.addRow(['Blocked', totalBlocked]);
  summarySheet.addRow(['Skipped', totalSkipped]);
  summarySheet.addRow(['Pass Rate', `${passRate}%`]);
  summarySheet.addRow([]);

  styleHeaderRow(
    summarySheet.addRow(['Suite', 'Total', 'Executed', 'Passed', 'Failed', 'Blocked', 'Skipped'])
  );
  for (const s of suites) {
    summarySheet.addRow([s.name, s.total, s.executed, s.passed, s.failed, s.blocked, s.skipped]);
  }
  autoFitColumns(summarySheet);

  // Sheet 2: Selenium Web (400)
  const webSheet = workbook.addWorksheet('Selenium Web (400)');
  styleHeaderRow(webSheet.addRow(['#', 'Suite', 'Test Case', 'Status', 'Duration (ms)', 'Error']));
  web.tests.forEach((t, idx) => {
    webSheet.addRow([idx + 1, t.suite, t.title, t.state, t.durationMs, t.error]);
  });
  autoFitColumns(webSheet);

  // Sheet 3: Appium Android (400)
  const androidSheet = workbook.addWorksheet('Appium Android (400)');
  styleHeaderRow(androidSheet.addRow(['#', 'Suite', 'Test Case', 'Status', 'Duration (ms)', 'Error']));
  android.tests.forEach((t, idx) => {
    androidSheet.addRow([idx + 1, t.suite, t.title, t.state, t.durationMs, t.error]);
  });
  autoFitColumns(androidSheet);

  // Sheet 4: Security (400)
  const secSheet = workbook.addWorksheet('Security (400)');
  styleHeaderRow(secSheet.addRow(['ID', 'Check', 'Status', 'Details']));
  secFindings.forEach((f) => {
    secSheet.addRow([f.id, f.name, f.status, f.detail]);
  });
  autoFitColumns(secSheet);

  // Sheet 5: Load (400)
  const loadSheet = workbook.addWorksheet('Load (400)');
  styleHeaderRow(
    loadSheet.addRow([
      'Scenario',
      'URL',
      'Total Requests',
      'Avg RPS',
      'p50 (ms)',
      'p95 (ms)',
      'p99 (ms)',
      'Errors',
      'Non-2xx',
    ])
  );
  loadResults.forEach((r) => {
    loadSheet.addRow([
      r.name,
      r.url,
      r.requestsTotal,
      r.rpsAvg,
      r.latencyP50Ms,
      r.latencyP95Ms,
      r.latencyP99Ms,
      r.errors,
      r.non2xx,
    ]);
  });
  if (loadChecks.length > 0) {
    loadSheet.addRow([]);
    styleHeaderRow(loadSheet.addRow(['ID', 'Load Check', 'Status', 'Details']));
    loadChecks.forEach((c) => {
      loadSheet.addRow([c.id, c.name, c.status, c.detail]);
    });
  }
  autoFitColumns(loadSheet);

  const xlsxPath = path.join(OUT_DIR, 'WorkHive-Master-Test-Report.xlsx');
  await workbook.xlsx.writeFile(xlsxPath);

  // Build Markdown Summary for GitHub Actions Workflow Summary
  const mdLines = [
    '# WorkHive — Master Test Report',
    '',
    '| Metric | Value |',
    '| --- | --- |',
    `| Total Unique Designed | ${totalDesigned} |`,
    `| Executed | ${totalExecuted} |`,
    `| Passed | ${totalPassed} |`,
    `| Failed | ${totalFailed} |`,
    `| Blocked | ${totalBlocked} |`,
    `| Skipped | ${totalSkipped} |`,
    `| Pass Rate | ${passRate}% |`,
    '',
    '## Suite Breakdown',
    '',
    '| Suite | Total | Passed | Failed | Blocked |',
    '| --- | ---: | ---: | ---: | ---: |',
    ...suites.map((s) => `| ${s.name} | ${s.total} | ${s.passed} | ${s.failed} | ${s.blocked} |`),
    '',
  ];

  if (loadResults.length > 0) {
    mdLines.push(
      '## Load Test Metrics',
      '',
      '| Scenario | Requests | Avg RPS | p50 (ms) | p99 (ms) | Errors |',
      '| --- | ---: | ---: | ---: | ---: | ---: |',
      ...loadResults.map(
        (r) =>
          `| ${r.name} | ${r.requestsTotal} | ${r.rpsAvg} | ${r.latencyP50Ms} | ${r.latencyP99Ms} | ${r.errors} |`
      ),
      ''
    );
  }

  if (secFindings.length > 0) {
    const sampleSec = [
      ...secFindings.filter((f) => f.status === 'FAIL'),
      ...secFindings.filter((f) => f.status === 'PASS').slice(0, 15),
    ];
    mdLines.push(
      `## Security & Vulnerability Highlights (${secPassed}/${secTotal} Passed)`,
      '',
      '| ID | Check | Status | Details |',
      '| --- | --- | --- | --- |',
      ...sampleSec.map(
        (f) => `| ${f.id} | ${f.name} | ${f.status} | ${String(f.detail).replace(/\|/g, '/')} |`
      ),
      ''
    );
  }

  const mdContent = mdLines.join('\n');
  fs.writeFileSync(path.join(OUT_DIR, 'summary.md'), mdContent);

  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, mdContent + '\n');
  }

  console.log(`Master Excel report generated: ${xlsxPath}`);
  console.log(
    `Total Executed: ${totalExecuted} | Passed: ${totalPassed} | Failed: ${totalFailed} | Pass Rate: ${passRate}%`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
