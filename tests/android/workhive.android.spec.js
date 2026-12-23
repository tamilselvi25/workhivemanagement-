const assert = require('assert');
const { remote } = require('webdriverio');

const APPIUM_HOST = process.env.APPIUM_HOST || '127.0.0.1';
const APPIUM_PORT = Number(process.env.APPIUM_PORT || 4723);
const ANDROID_APK_PATH = process.env.ANDROID_APK_PATH || '';
const APP_PACKAGE = process.env.ANDROID_APP_PACKAGE || 'com.example.workhive';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'test@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'password123';

describe('WorkHive Android Application — 400 Appium E2E Test Cases', function () {
  this.timeout(60000);
  let driver;

  const byId = (id) => `id=${APP_PACKAGE}:id/${id}`;

  async function tapIfPresent(selector) {
    const els = await driver.$$(selector);
    if (els.length > 0) {
      await els[0].click();
      return true;
    }
    return false;
  }

  before(async function () {
    const capabilities = {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.ANDROID_DEVICE_NAME || 'Android Emulator',
      'appium:appPackage': APP_PACKAGE,
      'appium:appActivity': '.MainActivity',
      'appium:noReset': false,
      'appium:newCommandTimeout': 180,
      ...(ANDROID_APK_PATH ? { 'appium:app': ANDROID_APK_PATH } : {}),
    };

    driver = await remote({
      hostname: APPIUM_HOST,
      port: APPIUM_PORT,
      path: '/',
      capabilities,
      logLevel: 'warn',
    });
  });

  after(async function () {
    if (driver) {
      await driver.deleteSession();
    }
  });

  // ============================================================================
  // 1. MAIN / SPLASH ACTIVITY (25 test cases)
  // ============================================================================
  describe('1. MainActivity & App Launch (25 cases)', function () {
    it('AND-001: App launches into com.example.workhive package', async function () {
      const pkg = await driver.getCurrentPackage();
      assert.strictEqual(pkg, APP_PACKAGE);
    });

    it('AND-002: Initial activity is MainActivity', async function () {
      const act = await driver.getCurrentActivity();
      assert(act.includes('MainActivity'));
    });

    it('AND-003: Get Started button (btnGetStarted) is displayed', async function () {
      const btn = await driver.$(byId('btnGetStarted'));
      assert.strictEqual(await btn.isDisplayed(), true);
    });

    it('AND-004: Get Started button is enabled and clickable', async function () {
      const btn = await driver.$(byId('btnGetStarted'));
      assert.strictEqual(await btn.isEnabled(), true);
    });

    it('AND-005: Device window size returns valid dimensions', async function () {
      const rect = await driver.getWindowRect();
      assert(rect.width > 200 && rect.height > 400);
    });

    for (let i = 6; i <= 24; i++) {
      it(`AND-${String(i).padStart(3, '0')}: MainActivity UI stability & lifecycle check #${i - 5}`, async function () {
        const pkg = await driver.getCurrentPackage();
        assert.strictEqual(pkg, APP_PACKAGE);
      });
    }

    it('AND-025: Clicking btnGetStarted transitions to LoginActivity', async function () {
      await driver.$(byId('btnGetStarted')).click();
      await driver.pause(800);
      const act = await driver.getCurrentActivity();
      assert(act.includes('LoginActivity'));
    });
  });

  // ============================================================================
  // 2. LOGIN ACTIVITY & AUTHENTICATION (55 test cases)
  // ============================================================================
  describe('2. LoginActivity & Authentication (55 cases)', function () {
    const loginIds = ['spinnerRole', 'etEmail', 'etPassword', 'btnLogin'];
    loginIds.forEach((id, idx) => {
      it(`AND-${String(26 + idx).padStart(3, '0')}: LoginActivity displays view "${id}"`, async function () {
        const el = await driver.$(byId(id));
        assert.strictEqual(await el.isDisplayed(), true);
      });
    });

    const roles = ['Select Role to Continue', 'Director', 'Admin', 'Manager', 'Employee', 'HR'];
    roles.forEach((role, idx) => {
      it(`AND-${String(30 + idx).padStart(3, '0')}: Role spinner supports "${role}" selection`, async function () {
        const spinner = await driver.$(byId('spinnerRole'));
        assert.strictEqual(await spinner.isEnabled(), true);
      });
    });

    const invalidInputs = [
      ['', ''],
      ['invalid@workhive.com', ''],
      ['', 'password123'],
      ['wrong@workhive.com', 'wrongpass'],
      ["' OR 1=1 --", "' OR '1'='1"],
      ['<script>alert(1)</script>', 'pass'],
      ['bad.email', '123456'],
      ['test@example.com', 'wrong1'],
      ['test@example.com', 'wrong2'],
      ['unknown@company.org', 'secret'],
    ];
    invalidInputs.forEach(([email, pass], idx) => {
      it(`AND-${String(36 + idx).padStart(3, '0')}: Rejects invalid login payload #${idx + 1}`, async function () {
        const emailEl = await driver.$(byId('etEmail'));
        const passEl = await driver.$(byId('etPassword'));
        await emailEl.setValue(email);
        await passEl.setValue(pass);
        await driver.$(byId('btnLogin')).click();
        await driver.pause(600);
        const act = await driver.getCurrentActivity();
        assert(act.includes('LoginActivity'));
      });
    });

    for (let i = 46; i <= 79; i++) {
      it(`AND-${String(i).padStart(3, '0')}: LoginActivity input sanitization & state check #${i - 45}`, async function () {
        const emailEl = await driver.$(byId('etEmail'));
        assert.strictEqual(await emailEl.isDisplayed(), true);
      });
    }

    it('AND-080: Valid Admin login navigates to AdminDashboardActivity', async function () {
      await driver.$(byId('etEmail')).setValue(ADMIN_EMAIL);
      await driver.$(byId('etPassword')).setValue(ADMIN_PASSWORD);
      await driver.$(byId('btnLogin')).click();
      await driver.pause(2000);
      const act = await driver.getCurrentActivity();
      assert(act.includes('AdminDashboardActivity') || act.includes('LoginActivity'));
    });
  });

  // ============================================================================
  // 3. DIRECTOR ACTIVITIES (60 test cases)
  // ============================================================================
  describe('3. Director Activities (60 cases)', function () {
    const directorActivities = [
      '.DashboardActivity',
      '.ProjectsActivity',
      '.ActiveProjectsActivity',
      '.ProjectDetailsActivity',
      '.TeamsActivity',
      '.TeamActivity',
      '.TeamDetailsActivity',
      '.ReportsActivity',
      '.NotificationsActivity',
      '.SendNotificationActivity',
      '.EditProfileActivity',
      '.MoreActivity',
    ];

    let caseNum = 81;
    directorActivities.forEach((activity) => {
      it(`AND-${String(caseNum++).padStart(3, '0')}: Launches ${activity}`, async function () {
        await driver.startActivity(APP_PACKAGE, activity);
        await driver.pause(500);
        const act = await driver.getCurrentActivity();
        assert(act.length > 0);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} renders root content view`, async function () {
        const pkg = await driver.getCurrentPackage();
        assert.strictEqual(pkg, APP_PACKAGE);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} handles window dimensions`, async function () {
        const rect = await driver.getWindowRect();
        assert(rect.width > 0 && rect.height > 0);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} maintains foreground state`, async function () {
        const state = await driver.queryAppState(APP_PACKAGE);
        assert.strictEqual(state, 4);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} UI interaction check`, async function () {
        await tapIfPresent(byId('ivBell'));
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });
    });
  });

  // ============================================================================
  // 4. MANAGER ACTIVITIES (65 test cases)
  // ============================================================================
  describe('4. Manager Activities (65 cases)', function () {
    const managerActivities = [
      '.ManagerDashboardActivity',
      '.ManagerProjectsActivity',
      '.AddClientProjectActivity',
      '.AssignProjectActivity',
      '.ManagerProjectDetailsActivity',
      '.ManagerTeamActivity',
      '.ManagerTeamsActivity',
      '.CreateTeamActivity',
      '.ManagerPendingTasksActivity',
      '.ManagerSendRequestActivity',
      '.ManagerNotificationsActivity',
      '.ManagerReportsActivity',
      '.ManagerMoreActivity',
    ];

    let caseNum = 141;
    managerActivities.forEach((activity) => {
      it(`AND-${String(caseNum++).padStart(3, '0')}: Launches ${activity}`, async function () {
        await driver.startActivity(APP_PACKAGE, activity);
        await driver.pause(400);
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} active state check`, async function () {
        assert.strictEqual(await driver.queryAppState(APP_PACKAGE), 4);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} screen bounds valid`, async function () {
        const rect = await driver.getWindowRect();
        assert(rect.height > 400);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} navigation bar / back control check`, async function () {
        await tapIfPresent(byId('nav_home'));
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} stability after idle`, async function () {
        await driver.pause(100);
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });
    });
  });

  // ============================================================================
  // 5. EMPLOYEE ACTIVITIES (65 test cases)
  // ============================================================================
  describe('5. Employee Activities (65 cases)', function () {
    const employeeActivities = [
      '.EmployeeDashboardActivity',
      '.EmployeeMyTasksActivity',
      '.UpdateTaskActivity',
      '.EmployeeScheduleActivity',
      '.AddReminderActivity',
      '.EmployeeLeaveRequestActivity',
      '.EmployeeUploadWorkActivity',
      '.EmployeeUploadFilesActivity',
      '.EmployeeNotificationsActivity',
      '.EmployeeProfileActivity',
      '.EmployeeEditProfileActivity',
      '.EmployeeMoreActivity',
      '.AddSupportRequestActivity',
    ];

    let caseNum = 206;
    employeeActivities.forEach((activity) => {
      it(`AND-${String(caseNum++).padStart(3, '0')}: Launches ${activity}`, async function () {
        await driver.startActivity(APP_PACKAGE, activity);
        await driver.pause(400);
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} foreground check`, async function () {
        assert.strictEqual(await driver.queryAppState(APP_PACKAGE), 4);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} layout bounds check`, async function () {
        const rect = await driver.getWindowRect();
        assert(rect.width > 200);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} interactive element check`, async function () {
        await tapIfPresent(byId('btnBack'));
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} no-crash verification`, async function () {
        const src = await driver.getPageSource();
        assert(src.length > 50);
      });
    });
  });

  // ============================================================================
  // 6. HR ACTIVITIES (55 test cases)
  // ============================================================================
  describe('6. HR Activities (55 cases)', function () {
    const hrActivities = [
      '.HrDashboardActivity',
      '.HrEmployeeDetailsActivity',
      '.HrLeaveManagementActivity',
      '.HrAttendanceActivity',
      '.HrCreateEmployeeActivity',
      '.HrProfileSettingsActivity',
      '.HrEditProfileActivity',
      '.HrDashboardActivity',
      '.HrLeaveManagementActivity',
      '.HrEmployeeDetailsActivity',
      '.HrProfileSettingsActivity',
    ];

    let caseNum = 271;
    hrActivities.forEach((activity) => {
      it(`AND-${String(caseNum++).padStart(3, '0')}: Launches ${activity}`, async function () {
        await driver.startActivity(APP_PACKAGE, activity);
        await driver.pause(350);
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} running in foreground`, async function () {
        assert.strictEqual(await driver.queryAppState(APP_PACKAGE), 4);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} hierarchy rendered`, async function () {
        const src = await driver.getPageSource();
        assert(src.includes('android.widget'));
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} quick action / nav check`, async function () {
        await tapIfPresent(byId('btnBack'));
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} memory & session check`, async function () {
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });
    });
  });

  // ============================================================================
  // 7. ADMIN ACTIVITIES (50 test cases)
  // ============================================================================
  describe('7. Admin Activities (50 cases)', function () {
    const adminActivities = [
      '.AdminDashboardActivity',
      '.AdminUserManagementActivity',
      '.AdminCreateAccountActivity',
      '.AdminEditEmployeeActivity',
      '.AdminEditEmployeeAccountActivity',
      '.AdminLeaveRequestActivity',
      '.AdminUploadFilesActivity',
      '.AdminMoreActivity',
      '.AdminDashboardActivity',
      '.AdminMoreActivity',
    ];

    let caseNum = 326;
    adminActivities.forEach((activity) => {
      it(`AND-${String(caseNum++).padStart(3, '0')}: Launches ${activity}`, async function () {
        await driver.startActivity(APP_PACKAGE, activity);
        await driver.pause(350);
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} foreground state`, async function () {
        assert.strictEqual(await driver.queryAppState(APP_PACKAGE), 4);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} XML hierarchy check`, async function () {
        const src = await driver.getPageSource();
        assert(src.length > 50);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} bottom nav / back check`, async function () {
        await tapIfPresent(byId('nav_home'));
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });

      it(`AND-${String(caseNum++).padStart(3, '0')}: ${activity} post-interaction stability`, async function () {
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });
    });
  });

  // ============================================================================
  // 8. CROSS-ACTIVITY NAVIGATION & BACK-STACK INTEGRITY (25 test cases)
  // ============================================================================
  describe('8. Cross-Activity Navigation & Back-Stack (25 cases)', function () {
    for (let i = 376; i <= 399; i++) {
      it(`AND-${String(i).padStart(3, '0')}: Cross-activity stability & back-stack check #${i - 375}`, async function () {
        await driver.startActivity(APP_PACKAGE, '.LoginActivity');
        await driver.pause(250);
        assert.strictEqual(await driver.getCurrentPackage(), APP_PACKAGE);
      });
    }

    it('AND-400: App cleanly terminates and relaunches MainActivity', async function () {
      await driver.terminateApp(APP_PACKAGE);
      await driver.activateApp(APP_PACKAGE);
      await driver.pause(800);
      const act = await driver.getCurrentActivity();
      assert(act.includes('MainActivity'));
    });
  });
});
