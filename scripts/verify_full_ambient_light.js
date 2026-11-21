const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

(async () => {
  let browser;
  try {
    console.log('=== STARTING EXTENDED AMBIENT CINEMA LIGHT VERIFICATION ===');
    browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1672, height: 941 });

    const sampleVideoPath = path.resolve('public/videos/wild_whispers.mp4');

    // 1. Personal Video Flow to Active Watch Room
    console.log('\n[TEST 1] Setting up Personal Video Watch Room...');
    await page.goto('http://localhost:3000/hangout/watch-together/create', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1500));

    const fileInput = await page.$('input[type="file"]');
    await fileInput.uploadFile(sampleVideoPath);
    await new Promise(r => setTimeout(r, 2000));

    // Continue to Room Settings
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Continue to Room Settings'));
      btn.click();
    });
    await new Promise(r => setTimeout(r, 1500));

    // Continue to Invite Friends
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Continue to Invite Friends'));
      btn.click();
    });
    await new Promise(r => setTimeout(r, 1500));

    // Start Watch Party / Enter Watch Room
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Start Watch Party') || b.textContent.includes('Continue to Watch Room'));
      btn.click();
    });
    await new Promise(r => setTimeout(r, 3000));

    // Play video to trigger active ambient light engine frame sampling
    console.log('[TEST 1.1] Playing personal video and awaiting ambient light transitions...');
    await page.evaluate(() => {
      const video = document.querySelector('video');
      if (video) {
        video.muted = true;
        video.play().catch(() => {});
      }
    });
    await new Promise(r => setTimeout(r, 2500));

    // Capture screenshot of Personal Video with Full Ambient Lighting
    const personalAmbientScreenshot = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534\\haven_watch_room_full_ambient_personal.png';
    await page.screenshot({ path: personalAmbientScreenshot });
    console.log('Saved Personal Video Full Ambient screenshot:', personalAmbientScreenshot);

    // Verify ambient layer elements and stacking contexts
    const layerAudit = await page.evaluate(() => {
      const root = document.querySelector('div[class*="rounded-[24px]"]');
      const rootBg = root ? root.style.backgroundImage : '';
      const aura = root ? root.firstElementChild : null;
      const auraBg = aura ? aura.style.background : '';

      // Check section backlights
      const allDivs = Array.from(document.querySelectorAll('div'));
      const blurDivs = allDivs.filter(d => d.style.filter && d.style.filter.includes('blur'));

      const panels = {
        hasRootFourQuadrantGlow: rootBg.includes('18% 82%') && rootBg.includes('82% 82%') && rootBg.includes('50% 92%'),
        hasFullRoomAura: auraBg.includes('25% 80%') && auraBg.includes('80% 80%'),
        totalBacklightLayers: blurDivs.length,
        backlights: blurDivs.map(d => ({
          filter: d.style.filter,
          opacity: d.style.opacity,
          zIndex: window.getComputedStyle(d).zIndex,
          pointerEvents: window.getComputedStyle(d).pointerEvents
        }))
      };

      // Check zIndex of UI components to ensure they render above backlights
      const header = document.querySelector('header');
      const section = document.querySelector('section');
      const aside = document.querySelector('aside');
      const footer = document.querySelector('footer');

      return {
        ...panels,
        headerZIndex: header ? window.getComputedStyle(header).zIndex : null,
        sectionZIndex: section ? window.getComputedStyle(section).zIndex : null,
        asideZIndex: aside ? window.getComputedStyle(aside).zIndex : null,
        footerZIndex: footer ? window.getComputedStyle(footer).zIndex : null,
      };
    });

    console.log('\nAmbient Layer & Stacking Context Audit:', JSON.stringify(layerAudit, null, 2));

    if (!layerAudit.hasRootFourQuadrantGlow) {
      throw new Error('Root container does not have 4-quadrant and bottom-edge radial gradients!');
    }
    if (!layerAudit.hasFullRoomAura) {
      throw new Error('Room canvas aura does not cover the bottom quadrant!');
    }
    if (layerAudit.totalBacklightLayers < 4) {
      throw new Error(`Expected at least 4 dedicated backlight layers, found ${layerAudit.totalBacklightLayers}`);
    }

    // 2. Test People Tab
    console.log('\n[TEST 2] Testing People Tab with Full Ambient Light...');
    await page.evaluate(() => {
      const peopleBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('People'));
      if (peopleBtn) peopleBtn.click();
    });
    await new Promise(r => setTimeout(r, 1500));

    const peopleAmbientScreenshot = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534\\haven_watch_room_full_ambient_people.png';
    await page.screenshot({ path: peopleAmbientScreenshot });
    console.log('Saved People Tab Full Ambient screenshot:', peopleAmbientScreenshot);

    // 3. Test Catalogue Item (Beyond the Tide / Sunset scene)
    console.log('\n[TEST 3] Testing Catalogue item with vivid sunset colors...');
    await page.goto('http://localhost:3000/hangout/watch-together/room?contentId=beyond-the-tide&roomName=Beyond+the+Tide+-+Watch+Party', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 2000));

    await page.evaluate(() => {
      const video = document.querySelector('video');
      if (video) {
        video.muted = true;
        video.play().catch(() => {});
      }
    });
    await new Promise(r => setTimeout(r, 2500));

    const catalogueAmbientScreenshot = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534\\haven_watch_room_full_ambient_catalogue.png';
    await page.screenshot({ path: catalogueAmbientScreenshot });
    console.log('Saved Catalogue Full Ambient screenshot:', catalogueAmbientScreenshot);

    console.log('\n=== ALL EXTENDED AMBIENT LIGHTING TESTS PASSED! ===');
  } catch (err) {
    console.error('VERIFICATION FAILED:', err);
    process.exit(1);
  } finally {
    if (browser) await browser.close();
  }
})();
