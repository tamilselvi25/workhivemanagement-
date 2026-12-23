const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

const WEB_URL = (process.env.WEB_URL || 'http://localhost:5173').replace(/\/$/, '');
const API_URL = (process.env.API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'test@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'password123';

async function createDriver() {
  const options = new chrome.Options();
  options.addArguments(
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--disable-gpu',
    '--window-size=1440,900'
  );
  const driver = await new Builder().forBrowser('chrome').setChromeOptions(options).build();
  await driver.manage().setTimeouts({ implicit: 3000, pageLoad: 15000 });
  return driver;
}

async function loginAsAdmin(driver) {
  await driver.get(`${WEB_URL}/login`);
  const emailInput = await driver.wait(until.elementLocated(By.css('input[type="email"]')), 8000);
  const passInput = await driver.findElement(By.css('input[type="password"]'));
  await emailInput.clear();
  await emailInput.sendKeys(ADMIN_EMAIL);
  await passInput.clear();
  await passInput.sendKeys(ADMIN_PASSWORD);
  await driver.findElement(By.css('button[type="submit"]')).click();
  await driver.wait(until.urlContains('/admin'), 10000);
}

async function apiFetchFromBrowser(driver, path, options = {}) {
  return driver.executeAsyncScript(
    function (url, opts, done) {
      const token = localStorage.getItem('workhive_access_token');
      const headers = Object.assign(
        { 'Content-Type': 'application/json' },
        token ? { Authorization: `Bearer ${token}` } : {},
        opts.headers || {}
      );
      fetch(url, Object.assign({}, opts, { headers }))
        .then(async (res) => {
          let body = null;
          try {
            body = await res.json();
          } catch {
            body = null;
          }
          done({ status: res.status, ok: res.ok, body });
        })
        .catch((err) => done({ status: 0, ok: false, error: String(err) }));
    },
    `${WEB_URL}${path}`,
    options
  );
}

module.exports = {
  WEB_URL,
  API_URL,
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  createDriver,
  loginAsAdmin,
  apiFetchFromBrowser,
};
