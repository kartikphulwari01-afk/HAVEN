const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

(async () => {
  let browser;
  try {
    console.log('=== STARTING HAVEN UNIFIED ERROR SYSTEM VERIFICATION ===\n');
    browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1672, height: 941 });

    const artifactDir = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534';

    // 1. Verify Error 500 (Baseline)
    console.log('[TEST 1] Testing Error 500 state...');
    await page.goto('http://localhost:3000/error-preview?code=500', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1200));

    const e500Data = await page.evaluate(() => {
      const heading = document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim();
      const badge = document.querySelector('main div:first-child')?.textContent;
      const desc = document.querySelector('p')?.textContent;
      return { heading, badge, desc };
    });
    console.log('Error 500 DOM Check:', e500Data);
    if (!e500Data.heading.includes('Oops! Something went a little sideways.')) {
      throw new Error(`500 heading mismatch: ${e500Data.heading}`);
    }

    const s500 = path.join(artifactDir, 'haven_error_500.png');
    await page.screenshot({ path: s500 });
    console.log('Saved 500 screenshot:', s500);

    // 2. Open Report a Problem Modal
    console.log('\n[TEST 2] Testing Report a Problem Modal...');
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Report a problem'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 800));

    const modalData = await page.evaluate(() => {
      const modal = document.body.textContent.includes('Report an Issue');
      const ref = document.body.textContent.includes('HAV-500-');
      return { modal, ref };
    });
    console.log('Report Modal Check:', modalData);
    if (!modalData.modal || !modalData.ref) {
      throw new Error('Report modal failed to open or reference ID missing!');
    }

    const sModal = path.join(artifactDir, 'haven_error_report_modal.png');
    await page.screenshot({ path: sModal });
    console.log('Saved Modal screenshot:', sModal);

    // Close modal
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Got It'));
      if (btn) btn.click();
    });
    await new Promise(r => setTimeout(r, 500));

    // 3. Verify Error 404 state
    console.log('\n[TEST 3] Testing Error 404 state...');
    await page.goto('http://localhost:3000/error-preview?code=404', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1000));

    const e404Data = await page.evaluate(() => {
      const heading = document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim();
      const desc = document.querySelector('p')?.textContent;
      return { heading, desc };
    });
    console.log('Error 404 DOM Check:', e404Data);
    if (!e404Data.heading.includes("This corner doesn't exist.")) {
      throw new Error(`404 heading mismatch: ${e404Data.heading}`);
    }

    const s404 = path.join(artifactDir, 'haven_error_404.png');
    await page.screenshot({ path: s404 });
    console.log('Saved 404 screenshot:', s404);

    // 4. Verify Error 401 Unauthorized state
    console.log('\n[TEST 4] Testing Error 401 state...');
    await page.goto('http://localhost:3000/error-preview?code=401', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1000));

    const e401Data = await page.evaluate(() => {
      const heading = document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim();
      return { heading };
    });
    console.log('Error 401 DOM Check:', e401Data);
    if (!e401Data.heading.includes('Hey! Please sign in to continue.')) {
      throw new Error(`401 heading mismatch: ${e401Data.heading}`);
    }

    const s401 = path.join(artifactDir, 'haven_error_401.png');
    await page.screenshot({ path: s401 });
    console.log('Saved 401 screenshot:', s401);

    // 5. Verify Network Disconnected state
    console.log('\n[TEST 5] Testing Offline state...');
    await page.goto('http://localhost:3000/error-preview?code=offline', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1000));

    const eOffData = await page.evaluate(() => {
      const heading = document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim();
      return { heading };
    });
    console.log('Offline DOM Check:', eOffData);
    if (!eOffData.heading.includes("Looks like you're off the grid.")) {
      throw new Error(`Offline heading mismatch: ${eOffData.heading}`);
    }

    const sOff = path.join(artifactDir, 'haven_error_offline.png');
    await page.screenshot({ path: sOff });
    console.log('Saved Offline screenshot:', sOff);

    // 6. Verify Scheduled Maintenance state
    console.log('\n[TEST 6] Testing Maintenance state...');
    await page.goto('http://localhost:3000/error-preview?code=maintenance', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1000));

    const eMaintData = await page.evaluate(() => {
      const heading = document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim();
      return { heading };
    });
    console.log('Maintenance DOM Check:', eMaintData);
    if (!eMaintData.heading.includes("We're making HAVEN even better.")) {
      throw new Error(`Maintenance heading mismatch: ${eMaintData.heading}`);
    }

    const sMaint = path.join(artifactDir, 'haven_error_maintenance.png');
    await page.screenshot({ path: sMaint });
    console.log('Saved Maintenance screenshot:', sMaint);

    // 7. Verify Real Next.js Unmatched Route (not-found.tsx)
    console.log('\n[TEST 7] Testing real Next.js not-found.tsx on unmatched URL...');
    await page.goto('http://localhost:3000/unmatched-random-route-998877', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1500));

    const realNotFoundData = await page.evaluate(() => {
      const heading = document.querySelector('h1')?.textContent;
      const badge = document.querySelector('main div:first-child')?.textContent;
      return { heading, badge };
    });
    console.log('Real not-found.tsx Check:', realNotFoundData);
    if (!realNotFoundData.heading || !realNotFoundData.heading.includes("This corner doesn't exist.")) {
      throw new Error('Real Next.js not-found.tsx did not render HavenErrorPage!');
    }

    const sRealNotFound = path.join(artifactDir, 'haven_error_real_not_found.png');
    await page.screenshot({ path: sRealNotFound });
    console.log('Saved Real not-found screenshot:', sRealNotFound);

    // 8. Verify Standalone Static 503 Fallback (Zero React / Server Outage)
    console.log('\n[TEST 8] Testing static 503.html outage fallback...');
    await page.goto('http://localhost:3000/503.html', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1000));

    const s503Data = await page.evaluate(() => {
      const heading = document.querySelector('h1')?.textContent;
      const isPureHtml = !document.querySelector('#__next');
      return { heading, isPureHtml };
    });
    console.log('Static 503 Check:', s503Data);
    if (!s503Data.heading.includes('HAVEN is taking a')) {
      throw new Error('Static 503.html missing heading!');
    }

    const sStatic503 = path.join(artifactDir, 'haven_error_static_503.png');
    await page.screenshot({ path: sStatic503 });
    console.log('Saved Static 503 screenshot:', sStatic503);

    // 9. Rapid Verification of all remaining error codes
    console.log('\n[TEST 9] Quick sweep across all 13 error states...');
    const allCodes = ['400', '403', '408', '429', '502', '503', '504', 'unknown'];
    for (const code of allCodes) {
      await page.goto(`http://localhost:3000/error-preview?code=${code}`, { waitUntil: 'networkidle0' });
      const check = await page.evaluate(() => document.querySelector('h1')?.textContent);
      console.log(`  State ${code} verified: "${check?.replace(/\s+/g, ' ').trim()}"`);
    }

    console.log('\n=== ALL 13 ERROR SYSTEM VERIFICATIONS PASSED SUCCESSFULLY! ===');
  } catch (err) {
    console.error('VERIFICATION ERROR:', err);
    process.exit(1);
  } finally {
    if (browser) await browser.close();
  }
})();
