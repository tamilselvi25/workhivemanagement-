# WorkHive E2E, Vulnerability & Load Testing Suite

This folder contains the Node.js automated testing suite for **WorkHive**:

- **Web App (Selenium WebDriver):** 400 E2E test cases in `web/workhive.web.spec.js`
- **Android App (Appium + WebdriverIO):** 400 E2E test cases in `android/workhive.android.spec.js`
- **Vulnerability & Security Audit:** `security/run-security-tests.js` (OWASP API checks, SQLi/JWT checks, `npm audit`, Python `bandit` SAST)
- **Load Testing:** `load/run-load-tests.js` (`autocannon` concurrent HTTP load tests against React & Django)

## Local Execution

1. **Install dependencies:**
   ```powershell
   cd tests
   npm.cmd install
   ```
2. **Ensure Django (`:8000`) and Vite (`:5173`) are running**, then run:
   ```powershell
   npm.cmd run test:web        # 400 Selenium Web E2E cases -> reports/web-selenium/report.html
   npm.cmd run test:security   # Vulnerability scan -> reports/security/vulnerability-report.md
   npm.cmd run test:load       # Load test -> reports/load/load-report.md
   ```
3. **Android Appium (400 cases)** — start an Android Emulator/device + Appium (`appium --port 4723`) with `ANDROID_APK_PATH` set:
   ```powershell
   $env:ANDROID_APK_PATH="C:\Users\ruban\AndroidStudioProjects\workhivefrontend\Workhive3\app\build\outputs\apk\debug\app-debug.apk"
   npm.cmd run test:android
   ```

## Virtual CI Execution (GitHub Actions)

The workflow `.github/workflows/workhive-e2e-ci.yml` runs all 4 suites automatically on push/PR/manual dispatch and uploads downloadable artifacts:
- `web-selenium-400-reports`
- `android-appium-400-reports`
- `android-debug-apk`
- `security-vulnerability-reports`
- `load-test-reports`
