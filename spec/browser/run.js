/* eslint-disable no-console */
// Runs spec/browser/*.spec.js with Jasmine in headless Chrome against
// dist/exceljs.js (build it first). Replaces grunt-contrib-jasmine, which is
// unmaintained and pinned an old puppeteer.
//
// Uses an installed Chrome through puppeteer-core, so nothing is downloaded.
// Set CHROME_PATH to pick the browser; otherwise the usual install paths are
// tried.

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const root = path.resolve(__dirname, '../..');

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);

function findChrome() {
  const found = CHROME_CANDIDATES.find(candidate => fs.existsSync(candidate));
  if (!found) {
    throw new Error(`No Chrome found. Set CHROME_PATH. Tried:\n  ${CHROME_CANDIDATES.join('\n  ')}`);
  }
  return found;
}

async function main() {
  const bundle = path.join(root, 'dist/exceljs.js');
  if (!fs.existsSync(bundle)) {
    throw new Error('dist/exceljs.js is missing: run the build first');
  }
  // jasmine-core's documented way to locate its browser files
  const jasmineDir = require('jasmine-core').files.path;
  const specs = fs
    .readdirSync(__dirname)
    .filter(file => file.endsWith('.spec.js'))
    .map(file => path.join(__dirname, file));

  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: true,
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage();
    page.on('console', message => console.log(`  [browser] ${message.text()}`));
    page.on('pageerror', error => console.log(`  [browser error] ${error.message}`));
    await page.setContent('<!DOCTYPE html><html><head></head><body></body></html>');

    // jasmine.js installs the jasmine globals itself; its boot.js would only
    // add the HTML reporter and start on window load, so it is left out.
    await page.addScriptTag({path: path.join(jasmineDir, 'jasmine.js')});
    await page.evaluate(() => {
      const env = window.jasmine.getEnv();
      window.__results = [];
      window.__done = new Promise(resolve => {
        env.addReporter({
          specDone: result => window.__results.push(result),
          jasmineDone: resolve,
        });
      });
    });

    await page.addScriptTag({path: bundle});
    for (const spec of specs) {
      // eslint-disable-next-line no-await-in-loop
      await page.addScriptTag({path: spec});
    }

    const overall = await page.evaluate(async () => {
      window.jasmine.getEnv().execute();
      const done = await window.__done;
      return {
        status: done.overallStatus,
        results: window.__results.map(result => ({
          name: result.fullName,
          status: result.status,
          failures: result.failedExpectations.map(failure => failure.message),
        })),
      };
    });

    for (const result of overall.results) {
      console.log(`  ${result.status === 'passed' ? '✓' : '✗'} ${result.name}`);
      result.failures.forEach(failure => console.log(`      ${failure}`));
    }
    const failed = overall.results.filter(result => result.status === 'failed').length;
    console.log(`\n  ${overall.results.length - failed} passing, ${failed} failing (${overall.status})`);
    if (overall.status !== 'passed' || !overall.results.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
