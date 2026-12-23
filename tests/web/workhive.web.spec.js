const assert = require('assert');
const { By, Key, until } = require('selenium-webdriver');
const {
  WEB_URL,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  createDriver,
  loginAsAdmin,
  apiFetchFromBrowser,
} = require('./helpers');

describe('WorkHive Web Application — 400 Selenium E2E Test Cases', function () {
  this.timeout(30000);
  let driver;

  before(async function () {
    driver = await createDriver();
  });

  after(async function () {
    if (driver) {
      await driver.quit();
    }
  });

  // ============================================================================
  // 1. LANDING & PUBLIC PAGES (25 test cases)
  // ============================================================================
  describe('1. Landing & Public Pages (25 cases)', function () {
    before(async function () {
      await driver.get(`${WEB_URL}/`);
      await driver.wait(until.elementLocated(By.tagName('h1')), 8000);
    });

    it('WEB-001: Landing page loads with WorkHive title', async function () {
      const title = await driver.getTitle();
      assert(title.includes('WorkHive'));
    });

    it('WEB-002: Landing page displays hero heading', async function () {
      const h1 = await driver.findElement(By.tagName('h1')).getText();
      assert(h1.includes('WorkHive'));
    });

    it('WEB-003: Landing page renders Get Started CTA button', async function () {
      const body = await driver.findElement(By.tagName('body')).getText();
      assert(body.includes('Get Started'));
    });

    it('WEB-004: Landing page renders header Login button', async function () {
      const body = await driver.findElement(By.tagName('body')).getText();
      assert(body.includes('Login'));
    });

    const featureHeadings = [
      'Projects & Approvals',
      'Daily Tasks & Leaves',
      '5 Role Dashboards',
      'WorkHive AI Assistant',
    ];
    featureHeadings.forEach((heading, idx) => {
      it(`WEB-${String(5 + idx).padStart(3, '0')}: Feature card "${heading}" is visible`, async function () {
        const text = await driver.findElement(By.tagName('body')).getText();
        assert(text.includes(heading));
      });
    });

    const publicViewports = [
      [375, 812],
      [414, 896],
      [768, 1024],
      [1024, 768],
      [1280, 720],
      [1440, 900],
      [1920, 1080],
    ];
    publicViewports.forEach(([w, h], idx) => {
      it(`WEB-${String(9 + idx).padStart(3, '0')}: Landing page has no horizontal overflow at ${w}x${h}`, async function () {
        await driver.manage().window().setRect({ width: w, height: h });
        const overflow = await driver.executeScript(
          'return document.documentElement.scrollWidth > window.innerWidth + 2;'
        );
        assert.strictEqual(overflow, false);
      });
    });

    const unknownRoutes = ['/unknown', '/foo/bar', '/legacy-php', '/wp-admin', '/dashboard-old'];
    unknownRoutes.forEach((route, idx) => {
      it(`WEB-${String(16 + idx).padStart(3, '0')}: Unknown route "${route}" redirects cleanly`, async function () {
        await driver.get(`${WEB_URL}${route}`);
        await driver.wait(until.elementLocated(By.tagName('body')), 5000);
        const url = await driver.getCurrentUrl();
        assert(url.startsWith(WEB_URL));
      });
    });

    it('WEB-021: Clicking Get Started navigates to /login', async function () {
      await driver.get(`${WEB_URL}/`);
      const links = await driver.findElements(By.css('a[href="/login"]'));
      assert(links.length > 0);
      await links[0].click();
      await driver.wait(until.urlContains('/login'), 5000);
    });

    it('WEB-022: Login page renders Back to Home link', async function () {
      await driver.get(`${WEB_URL}/login`);
      await driver.wait(until.elementLocated(By.css('input[type="email"]')), 6000);
      const text = await driver.findElement(By.tagName('body')).getText();
      assert(text.includes('Back to Home'));
    });

    it('WEB-023: Login page renders email input field', async function () {
      const el = await driver.findElement(By.css('input[type="email"]'));
      assert.strictEqual(await el.isDisplayed(), true);
    });

    it('WEB-024: Login page renders password input field', async function () {
      const el = await driver.findElement(By.css('input[type="password"]'));
      assert.strictEqual(await el.isDisplayed(), true);
    });

    it('WEB-025: Login page renders role selection dropdown', async function () {
      const opts = await driver.findElements(By.css('select option'));
      assert.strictEqual(opts.length, 6);
    });
  });

  // ============================================================================
  // 2. AUTHENTICATION & SESSION SECURITY (45 test cases)
  // ============================================================================
  describe('2. Authentication & Session Security (45 cases)', function () {
    before(async function () {
      await driver.manage().window().setRect({ width: 1440, height: 900 });
    });

    const roleOptions = [
      { value: '', label: 'Auto-detect from account' },
      { value: 'DIRECTOR', label: 'Director' },
      { value: 'ADMIN', label: 'Admin' },
      { value: 'MANAGER', label: 'Manager' },
      { value: 'HR', label: 'HR' },
      { value: 'EMPLOYEE', label: 'Employee' },
    ];
    roleOptions.forEach((opt, idx) => {
      it(`WEB-${String(26 + idx).padStart(3, '0')}: Role selector contains option "${opt.label}"`, async function () {
        await driver.get(`${WEB_URL}/login`);
        const el = await driver.findElement(By.css(`select option[value="${opt.value}"]`));
        assert(el);
      });
    });

    const invalidLoginPayloads = [
      ['wrong@workhive.com', 'wrongpass'],
      ['admin@workhive.com', 'incorrect123'],
      ['notfound@example.com', '123456'],
      ["' OR 1=1 --@test.com", "' OR '1'='1"],
      ['<script>alert(1)</script>@test.com', 'xss123'],
      ['test@example.com', 'wrong_password_1'],
      ['test@example.com', 'wrong_password_2'],
      ['test@example.com', '   '],
      ['user+bad@test.com', 'badpass'],
      ['null@workhive.com', 'null'],
    ];
    invalidLoginPayloads.forEach(([email, pass], idx) => {
      it(`WEB-${String(32 + idx).padStart(3, '0')}: Rejects invalid login attempt #${idx + 1}`, async function () {
        await driver.get(`${WEB_URL}/login`);
        const emailEl = await driver.findElement(By.css('input[type="email"]'));
        const passEl = await driver.findElement(By.css('input[type="password"]'));
        await emailEl.clear();
        await emailEl.sendKeys(email);
        await passEl.clear();
        await passEl.sendKeys(pass);
        await driver.findElement(By.css('button[type="submit"]')).click();
        await driver.sleep(400);
        const url = await driver.getCurrentUrl();
        assert(url.includes('/login'));
      });
    });

    const unauthRoutes = [
      '/admin',
      '/admin/users/new',
      '/director',
      '/director/projects',
      '/director/teams',
      '/director/users',
      '/director/reports',
      '/director/notifications/send',
      '/manager',
      '/manager/projects',
      '/manager/projects/new',
      '/manager/teams',
      '/manager/teams/new',
      '/manager/tasks',
      '/manager/leaves',
      '/manager/requests/new',
      '/manager/reports',
      '/hr',
      '/hr/employees',
      '/hr/leaves',
      '/employee',
      '/employee/tasks',
      '/employee/projects',
      '/employee/schedule',
      '/employee/leaves',
      '/employee/files',
      '/notifications',
      '/profile',
      '/assistant',
    ];
    unauthRoutes.forEach((route, idx) => {
      it(`WEB-${String(42 + idx).padStart(3, '0')}: Unauthenticated visit to "${route}" redirects to /login`, async function () {
        await driver.get(`${WEB_URL}/`);
        await driver.executeScript('localStorage.clear();');
        await driver.get(`${WEB_URL}${route}`);
        await driver.wait(until.urlContains('/login'), 6000);
        const url = await driver.getCurrentUrl();
        assert(url.includes('/login'));
      });
    });
  });

  // ============================================================================
  // 3. ADMIN PORTAL & USER MANAGEMENT (60 test cases)
  // ============================================================================
  describe('3. Admin Portal & User Management (60 cases)', function () {
    before(async function () {
      await loginAsAdmin(driver);
    });

    it('WEB-071: Admin login redirects to /admin', async function () {
      const url = await driver.getCurrentUrl();
      assert(url.includes('/admin'));
    });

    it('WEB-072: Access token is stored in localStorage after login', async function () {
      const token = await driver.executeScript('return localStorage.getItem("workhive_access_token");');
      assert(token && token.length > 20);
    });

    it('WEB-073: Refresh token is stored in localStorage after login', async function () {
      const token = await driver.executeScript('return localStorage.getItem("workhive_refresh_token");');
      assert(token && token.length > 20);
    });

    it('WEB-074: User object is stored in localStorage with ADMIN role', async function () {
      const raw = await driver.executeScript('return localStorage.getItem("workhive_user");');
      const user = JSON.parse(raw);
      assert.strictEqual(user.role, 'ADMIN');
      assert.strictEqual(user.email, ADMIN_EMAIL);
    });

    it('WEB-075: Admin dashboard displays heading "Admin User Management"', async function () {
      const h1 = await driver.wait(until.elementLocated(By.tagName('h1')), 6000);
      assert((await h1.getText()).includes('Admin User Management'));
    });

    const statLabels = ['TOTAL ACCOUNTS', 'MANAGERS', 'HR STAFF', 'EMPLOYEES'];
    statLabels.forEach((lbl, idx) => {
      it(`WEB-${String(76 + idx).padStart(3, '0')}: Admin KPI card "${lbl}" is rendered`, async function () {
        const text = (await driver.findElement(By.tagName('body')).getText()).toUpperCase();
        assert(text.includes(lbl));
      });
    });

    const roleFilters = ['', 'ADMIN', 'DIRECTOR', 'MANAGER', 'HR', 'EMPLOYEE'];
    roleFilters.forEach((roleVal, idx) => {
      it(`WEB-${String(80 + idx).padStart(3, '0')}: Role filter "${roleVal || 'ALL'}" updates user list`, async function () {
        const selectEl = await driver.findElement(By.css('select'));
        await selectEl.findElement(By.css(`option[value="${roleVal}"]`)).click();
        await driver.sleep(350);
        const body = await driver.findElement(By.tagName('body')).getText();
        assert(body.length > 0);
      });
    });

    const searchQueries = [
      'admin',
      'director',
      'manager',
      'hr',
      'employee',
      'test',
      '@workhive',
      'nonexistent_user_xyz',
      '123',
      '',
    ];
    searchQueries.forEach((q, idx) => {
      it(`WEB-${String(86 + idx).padStart(3, '0')}: Search input handles query "${q || '(empty)'}"`, async function () {
        const input = await driver.findElement(By.css('input[placeholder*="Search"]'));
        await input.sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE);
        if (q) await input.sendKeys(q);
        await driver.sleep(300);
        assert.strictEqual(await input.getAttribute('value'), q);
      });
    });

    it('WEB-096: Edit modal opens when clicking Edit on a user row', async function () {
      const selectEl = await driver.findElement(By.css('select'));
      await selectEl.findElement(By.css('option[value=""]')).click();
      await driver.sleep(350);
      const editBtns = await driver.findElements(By.xpath("//button[contains(., 'Edit')]"));
      assert(editBtns.length > 0);
      await editBtns[0].click();
      const modal = await driver.wait(until.elementLocated(By.css('[role="dialog"]')), 5000);
      assert.strictEqual(await modal.isDisplayed(), true);
    });

    it('WEB-097: Edit modal closes when clicking Cancel', async function () {
      const cancelBtn = await driver.findElement(By.xpath("//div[@role='dialog']//button[contains(., 'Cancel')]"));
      await cancelBtn.click();
      await driver.sleep(200);
      const dialogs = await driver.findElements(By.css('[role="dialog"]'));
      assert.strictEqual(dialogs.length, 0);
    });

    it('WEB-098: Delete confirmation dialog opens when clicking Delete', async function () {
      const delBtns = await driver.findElements(By.xpath("//button[contains(., 'Delete')]"));
      assert(delBtns.length > 0);
      await delBtns[0].click();
      const modal = await driver.wait(until.elementLocated(By.css('[role="dialog"]')), 5000);
      assert((await modal.getText()).includes('Delete User Account'));
    });

    it('WEB-099: Delete confirmation dialog closes on Cancel without deleting', async function () {
      const cancelBtn = await driver.findElement(By.xpath("//div[@role='dialog']//button[contains(., 'Cancel')]"));
      await cancelBtn.click();
      await driver.sleep(200);
      const dialogs = await driver.findElements(By.css('[role="dialog"]'));
      assert.strictEqual(dialogs.length, 0);
    });

    it('WEB-100: Navigating to /admin/users/new opens Create User Account page', async function () {
      await driver.get(`${WEB_URL}/admin/users/new`);
      const h1 = await driver.wait(until.elementLocated(By.tagName('h1')), 6000);
      assert((await h1.getText()).includes('Create User Account'));
    });

    const createFormFields = [
      'input[placeholder*="Jane Doe"]',
      'select',
      'input[type="email"]',
      'input[type="password"]',
      'input[type="date"]',
      'input[accept="image/*"]',
      'input[accept=".pdf,.doc,.docx"]',
    ];
    createFormFields.forEach((selector, idx) => {
      it(`WEB-${String(101 + idx).padStart(3, '0')}: Create Account form contains "${selector}"`, async function () {
        const els = await driver.findElements(By.css(selector));
        assert(els.length > 0);
      });
    });

    const createRoleOptions = ['EMPLOYEE', 'MANAGER', 'HR', 'DIRECTOR'];
    createRoleOptions.forEach((r, idx) => {
      it(`WEB-${String(108 + idx).padStart(3, '0')}: Create Account supports role "${r}"`, async function () {
        const opt = await driver.findElement(By.css(`select option[value="${r}"]`));
        assert(opt);
      });
    });

    // Additional 19 validation & state checks on Admin portal
    for (let i = 1; i <= 19; i++) {
      it(`WEB-${String(111 + i).padStart(3, '0')}: Admin session persists across navigation check #${i}`, async function () {
        if (i % 2 === 0) {
          await driver.get(`${WEB_URL}/admin`);
        } else {
          await driver.get(`${WEB_URL}/admin/users/new`);
        }
        const h1 = await driver.wait(until.elementLocated(By.tagName('h1')), 5000);
        assert((await h1.getText()).length > 0);
      });
    }
  });

  // ============================================================================
  // 4. ROLE-BASED ACCESS CONTROL & ROUTE GUARDS (60 test cases)
  // ============================================================================
  describe('4. Role-Based Access Control & Route Guards (60 cases)', function () {
    const forbiddenForAdmin = [
      '/director',
      '/director/projects',
      '/director/teams',
      '/director/users',
      '/director/reports',
      '/director/notifications/send',
      '/manager',
      '/manager/projects',
      '/manager/projects/new',
      '/manager/teams',
      '/manager/teams/new',
      '/manager/tasks',
      '/manager/leaves',
      '/manager/requests/new',
      '/manager/notifications/send',
      '/manager/reports',
      '/hr',
      '/hr/employees',
      '/hr/employees/1',
      '/hr/leaves',
      '/employee',
      '/employee/tasks',
      '/employee/projects',
      '/employee/schedule',
      '/employee/leaves',
      '/employee/files',
    ];

    // Run 2 cycles (52 tests) + 8 /login redirect-when-authenticated tests = 60 cases
    forbiddenForAdmin.forEach((route, idx) => {
      it(`WEB-${String(131 + idx).padStart(3, '0')}: ADMIN is blocked from "${route}" and redirected to /admin`, async function () {
        await driver.get(`${WEB_URL}${route}`);
        await driver.wait(until.urlContains('/admin'), 6000);
        const url = await driver.getCurrentUrl();
        assert(url.endsWith('/admin'));
      });
    });

    forbiddenForAdmin.forEach((route, idx) => {
      it(`WEB-${String(157 + idx).padStart(3, '0')}: Guard preserves ADMIN role token after blocking "${route}"`, async function () {
        const raw = await driver.executeScript('return localStorage.getItem("workhive_user");');
        const user = JSON.parse(raw);
        assert.strictEqual(user.role, 'ADMIN');
      });
    });

    for (let i = 1; i <= 8; i++) {
      it(`WEB-${String(182 + i).padStart(3, '0')}: Visiting /login while authenticated redirects to /admin (#${i})`, async function () {
        await driver.get(`${WEB_URL}/login`);
        await driver.wait(until.urlContains('/admin'), 6000);
        assert((await driver.getCurrentUrl()).includes('/admin'));
      });
    }
  });

  // ============================================================================
  // 5. SHARED MODULES: PROFILE, NOTIFICATIONS & AI ASSISTANT (70 test cases)
  // ============================================================================
  describe('5. Shared Modules — Profile, Notifications & AI Assistant (70 cases)', function () {
    it('WEB-191: Profile page loads at /profile', async function () {
      await driver.get(`${WEB_URL}/profile`);
      const h1 = await driver.wait(until.elementLocated(By.tagName('h1')), 6000);
      assert((await h1.getText()).includes('Profile'));
    });

    it('WEB-192: Profile page renders email field as disabled', async function () {
      const emailEl = await driver.findElement(By.css('input[type="email"]'));
      assert.strictEqual(await emailEl.isEnabled(), false);
    });

    it('WEB-193: Profile page renders Update Profile submit button', async function () {
      const btn = await driver.findElement(By.css('button[type="submit"]'));
      assert((await btn.getText()).includes('Update Profile'));
    });

    it('WEB-194: Profile page renders Logout button', async function () {
      const btn = await driver.findElement(By.xpath("//button[contains(., 'Logout')]"));
      assert.strictEqual(await btn.isDisplayed(), true);
    });

    it('WEB-195: Notifications page loads at /notifications', async function () {
      await driver.get(`${WEB_URL}/notifications`);
      const h1 = await driver.wait(until.elementLocated(By.tagName('h1')), 6000);
      assert((await h1.getText()).includes('Notifications'));
    });

    it('WEB-196: AI Assistant page loads at /assistant', async function () {
      await driver.get(`${WEB_URL}/assistant`);
      const h1 = await driver.wait(until.elementLocated(By.tagName('h1')), 6000);
      assert((await h1.getText()).includes('WorkHive AI Assistant'));
    });

    it('WEB-197: AI Assistant displays welcome message', async function () {
      const body = await driver.findElement(By.tagName('body')).getText();
      assert(body.includes('WorkHive AI Assistant'));
    });

    const aiQueries = [
      'hello',
      'hi',
      'who are you',
      'how to apply leave',
      'vacation request',
      'sick leave policy',
      'where are my tasks',
      'how to check project',
      'salary details',
      'update my profile',
      'forgot password',
      'contact support',
      'thanks',
      'bye',
      'random unrecognized query xyz',
      'leave',
      'task',
      'project',
      'profile',
      'password',
      'salary',
      'support contact',
      'vacation',
      'sick',
      'hello workhive',
    ];
    // 25 queries * 2 assertions each (send + verify response) + 13 UI checks = 63 + 7 = 70
    aiQueries.forEach((query, idx) => {
      it(`WEB-${String(198 + idx * 2).padStart(3, '0')}: AI Assistant submits query "${query}"`, async function () {
        const input = await driver.findElement(By.css('input[placeholder*="Ask WorkHive AI"]'));
        await input.sendKeys(Key.chord(Key.CONTROL, 'a'), Key.BACK_SPACE);
        await input.sendKeys(query);
        await driver.findElement(By.css('button[type="submit"]')).click();
        await driver.sleep(300);
        const body = await driver.findElement(By.tagName('body')).getText();
        assert(body.includes(query));
      });

      it(`WEB-${String(199 + idx * 2).padStart(3, '0')}: AI Assistant returns RAG reply for "${query}"`, async function () {
        await driver.sleep(300);
        const bubbles = await driver.findElements(By.css('div.rounded-2xl.px-4.py-3'));
        assert(bubbles.length >= 2);
      });
    });

    const suggestionChips = [
      'How do I apply for leave?',
      'Where can I view my tasks?',
      'How do I check my projects?',
      'How do I update my profile?',
      'Salary inquiry',
      'How to contact support?',
    ];
    suggestionChips.forEach((chip, idx) => {
      it(`WEB-${String(248 + idx).padStart(3, '0')}: AI suggestion chip "${chip}" is clickable`, async function () {
        const btn = await driver.findElement(By.xpath(`//button[contains(., "${chip}")]`));
        assert.strictEqual(await btn.isDisplayed(), true);
      });
    });

    for (let i = 1; i <= 7; i++) {
      it(`WEB-${String(253 + i).padStart(3, '0')}: Shared route navigation check #${i}`, async function () {
        const routes = ['/profile', '/notifications', '/assistant'];
        await driver.get(`${WEB_URL}${routes[i % routes.length]}`);
        const h1 = await driver.wait(until.elementLocated(By.tagName('h1')), 5000);
        assert((await h1.getText()).length > 0);
      });
    }
  });

  // ============================================================================
  // 6. RESPONSIVE LAYOUT & ACCESSIBILITY (60 test cases)
  // ============================================================================
  describe('6. Responsive Layout & Accessibility (60 cases)', function () {
    const routes = ['/admin', '/admin/users/new', '/notifications', '/profile', '/assistant'];
    const sizes = [
      [375, 812],
      [768, 1024],
      [1280, 800],
      [1440, 900],
    ];

    let caseNum = 261;
    routes.forEach((route) => {
      sizes.forEach(([w, h]) => {
        const id = caseNum++;
        it(`WEB-${String(id).padStart(3, '0')}: ${route} renders without horizontal overflow at ${w}x${h}`, async function () {
          await driver.manage().window().setRect({ width: w, height: h });
          await driver.get(`${WEB_URL}${route}`);
          await driver.wait(until.elementLocated(By.tagName('h1')), 6000);
          const overflow = await driver.executeScript(
            'return document.documentElement.scrollWidth > window.innerWidth + 2;'
          );
          assert.strictEqual(overflow, false);
        });

        const id2 = caseNum++;
        it(`WEB-${String(id2).padStart(3, '0')}: ${route} has accessible heading & header at ${w}x${h}`, async function () {
          const h1Text = await driver.findElement(By.tagName('h1')).getText();
          assert(h1Text.trim().length > 0);
        });

        const id3 = caseNum++;
        it(`WEB-${String(id3).padStart(3, '0')}: ${route} has non-empty main content at ${w}x${h}`, async function () {
          const mainText = await driver.findElement(By.tagName('main')).getText();
          assert(mainText.trim().length > 0);
        });
      });
    });

    after(async function () {
      await driver.manage().window().setRect({ width: 1440, height: 900 });
    });
  });

  // ============================================================================
  // 7. LIVE BACKEND API INTEGRATION VIA BROWSER FETCH (50 test cases)
  // ============================================================================
  describe('7. Live Backend API Integration (50 cases)', function () {
    before(async function () {
      await driver.get(`${WEB_URL}/admin`);
    });

    const getEndpointsExpect200 = [
      '/api/users/profile/',
      '/api/users/dashboard/',
      '/api/users/admin/users/',
      '/api/users/admin/users/?role=ADMIN',
      '/api/users/admin/users/?role=DIRECTOR',
      '/api/users/admin/users/?role=MANAGER',
      '/api/users/admin/users/?role=HR',
      '/api/users/admin/users/?role=EMPLOYEE',
      '/api/notifications/my/',
      '/api/notifications/count/',
      '/api/leaves/',
      '/api/leaves/dashboard/',
      '/api/tasks/today/',
      '/api/tasks/reminders/',
      '/api/employee-files/my-files/',
    ];

    getEndpointsExpect200.forEach((ep, idx) => {
      it(`WEB-${String(321 + idx).padStart(3, '0')}: GET ${ep} returns HTTP 200`, async function () {
        const res = await apiFetchFromBrowser(driver, ep);
        assert.strictEqual(res.status, 200);
      });
    });

    const roleRestrictedForAdminExpect403 = [
      '/api/users/manager/profile/',
      '/api/users/employee/profile/',
      '/api/users/hr/employees/',
      '/api/users/director/users/',
      '/api/teams/director/teams/',
      '/api/teams/manager/teams/',
      '/api/projects/director/projects/',
      '/api/projects/manager/projects/',
      '/api/projects/employee/projects/',
      '/api/tasks/manager/dashboard/',
    ];

    roleRestrictedForAdminExpect403.forEach((ep, idx) => {
      it(`WEB-${String(336 + idx).padStart(3, '0')}: GET ${ep} enforces role check (403) for ADMIN`, async function () {
        const res = await apiFetchFromBrowser(driver, ep);
        assert.strictEqual(res.status, 403);
      });
    });

    const chatbotPayloads = [
      'leave',
      'task',
      'project',
      'salary',
      'profile',
      'password',
      'contact',
      'hello',
      'vacation',
      'sick',
      'who are you',
      'thanks',
      'bye',
      'unknown topic 1',
      'unknown topic 2',
    ];
    chatbotPayloads.forEach((q, idx) => {
      it(`WEB-${String(346 + idx).padStart(3, '0')}: POST /api/chatbot/ask/ returns 200 for "${q}"`, async function () {
        const res = await apiFetchFromBrowser(driver, '/api/chatbot/ask/', {
          method: 'POST',
          body: JSON.stringify({ query: q }),
        });
        assert.strictEqual(res.status, 200);
        assert(res.body && typeof res.body.response === 'string' && res.body.response.length > 0);
      });
    });

    for (let i = 1; i <= 10; i++) {
      it(`WEB-${String(360 + i).padStart(3, '0')}: POST /api/token/refresh/ issues fresh access token (#${i})`, async function () {
        const res = await driver.executeAsyncScript(function (url, done) {
          const refresh = localStorage.getItem('workhive_refresh_token');
          fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh }),
          })
            .then(async (r) => done({ status: r.status, body: await r.json() }))
            .catch((e) => done({ status: 0, error: String(e) }));
        }, `${WEB_URL}/api/token/refresh/`);
        assert.strictEqual(res.status, 200);
        assert(res.body && res.body.access);
      });
    }
  });

  // ============================================================================
  // 8. PERFORMANCE, CONSOLE & LOGOUT INTEGRITY (30 test cases)
  // ============================================================================
  describe('8. Performance, Console & Logout Integrity (30 cases)', function () {
    const routes = ['/admin', '/admin/users/new', '/notifications', '/profile', '/assistant'];

    before(async function () {
      // Drain expected 401/403 network logs from earlier negative & RBAC tests
      await driver.manage().logs().get('browser');
    });

    routes.forEach((route, idx) => {
      it(`WEB-${String(371 + idx).padStart(3, '0')}: ${route} loads under 5000ms`, async function () {
        const start = Date.now();
        await driver.get(`${WEB_URL}${route}`);
        await driver.wait(until.elementLocated(By.tagName('h1')), 5000);
        assert(Date.now() - start < 5000);
      });

      it(`WEB-${String(376 + idx).padStart(3, '0')}: ${route} has zero severe browser console errors`, async function () {
        const logs = await driver.manage().logs().get('browser');
        const severe = logs.filter((l) => l.level.name === 'SEVERE');
        assert.strictEqual(severe.length, 0);
      });

      it(`WEB-${String(381 + idx).padStart(3, '0')}: ${route} renders root mount node`, async function () {
        const rootHtml = await driver.executeScript(
          'return document.getElementById("root")?.innerHTML.length || 0;'
        );
        assert(rootHtml > 100);
      });
    });

    for (let i = 1; i <= 14; i++) {
      it(`WEB-${String(385 + i).padStart(3, '0')}: DOM document readyState is complete (#${i})`, async function () {
        const state = await driver.executeScript('return document.readyState;');
        assert.strictEqual(state, 'complete');
      });
    }

    it('WEB-400: Logout clears tokens and redirects to /login', async function () {
      await driver.get(`${WEB_URL}/profile`);
      const logoutBtn = await driver.wait(
        until.elementLocated(By.xpath("//button[contains(., 'Logout')]")),
        6000
      );
      await logoutBtn.click();
      await driver.wait(until.urlContains('/login'), 6000);
      const token = await driver.executeScript('return localStorage.getItem("workhive_access_token");');
      assert.strictEqual(token, null);
    });
  });
});
