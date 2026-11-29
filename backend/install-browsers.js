const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Keep existing PLAYWRIGHT_BROWSERS_PATH if provided, otherwise default to '0' (node_modules)
const targetPath = process.env.PLAYWRIGHT_BROWSERS_PATH || '0';
process.env.PLAYWRIGHT_BROWSERS_PATH = targetPath;

console.log('[install-browsers] Using PLAYWRIGHT_BROWSERS_PATH=' + targetPath);

const localBrowsersDir = targetPath === '0'
  ? path.resolve(__dirname, 'node_modules', 'playwright-core', '.local-browsers')
  : path.resolve(targetPath);
let alreadyInstalled = false;

if (fs.existsSync(localBrowsersDir)) {
  try {
    const files = fs.readdirSync(localBrowsersDir);
    if (files.some(f => f.startsWith('chromium') || f.startsWith('chrome'))) {
      console.log('[install-browsers] Chromium binary already detected in ' + localBrowsersDir);
      alreadyInstalled = true;
    }
  } catch (e) {}
}

if (!alreadyInstalled) {
  console.log('[install-browsers] Installing Playwright Chromium browser binary...');
  try {
    execSync('npx playwright install chromium', {
      stdio: 'inherit',
      env: {
        ...process.env,
        PLAYWRIGHT_BROWSERS_PATH: targetPath,
      },
    });
    console.log('[install-browsers] Playwright Chromium installation completed successfully.');
  } catch (err) {
    console.error('[install-browsers] Error installing Playwright Chromium:', err.message);
  }
} else {
  console.log('[install-browsers] Skipping download, browser is already available in ' + localBrowsersDir);
}

// Ensure execution permissions on Linux/macOS
try {
  if (process.platform !== 'win32' && fs.existsSync(localBrowsersDir)) {
    execSync(`chmod -R 755 "${localBrowsersDir}"`);
    console.log('[install-browsers] Ensured executable permissions on ' + localBrowsersDir);
  }
} catch (e) {
  console.warn('[install-browsers] Could not set permissions:', e.message);
}
