const puppeteer = require('puppeteer-core');
const path = require('path');

(async () => {
  try {
    console.log('=== STARTING PLAYBACK SETTINGS VERIFICATION ===');
    const browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1672, height: 941 });

    const targetUrl = 'http://localhost:3000/hangout/watch-together/room?contentId=beyond-the-tide&roomName=Beyond+the+Tide+-+Watch+Party';
    console.log('Navigating to', targetUrl);
    await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 2000));

    // 1. Locate and click the Playback Settings gear button
    console.log('[STEP 1] Clicking Playback Settings gear button...');
    const gearBtn = await page.$('button[title="Playback Settings"]');
    if (!gearBtn) {
      throw new Error('Playback Settings gear button not found!');
    }
    await gearBtn.click();
    await new Promise(r => setTimeout(r, 600));

    // 2. Measure Panel Metrics
    console.log('[STEP 2] Measuring Panel Metrics & Proportions...');
    const panelMetrics = await page.evaluate(() => {
      // Find the settings panel (child with Playback Settings title)
      const titleEl = Array.from(document.querySelectorAll('h4')).find(h => h.textContent.includes('Playback Settings'));
      if (!titleEl) return { error: 'Settings panel title not found!' };

      const panel = titleEl.closest('.rounded-\\[24px\\]') || titleEl.closest('[style*="rgba(168, 85, 247"]');
      if (!panel) return { error: 'Panel container not found!' };

      const box = panel.getBoundingClientRect();
      const style = window.getComputedStyle(panel);

      // Check Video Player bounds
      const videoContainer = panel.closest('.relative.w-full.h-full') || panel.parentElement;
      const videoBox = videoContainer ? videoContainer.getBoundingClientRect() : null;

      // Check Quality and Captions cards
      const hdTitle = Array.from(panel.querySelectorAll('span')).find(s => s.textContent.trim() === 'HD Video Quality');
      const ccTitle = Array.from(panel.querySelectorAll('span')).find(s => s.textContent.trim() === 'Captions');

      // Check Speed Buttons
      const speedButtons = Array.from(panel.querySelectorAll('button')).filter(b => /\d+(\.\d+)?x/.test(b.textContent.trim()));
      const speedList = speedButtons.map(b => ({
        label: b.textContent.trim(),
        width: Math.round(b.getBoundingClientRect().width),
        height: Math.round(b.getBoundingClientRect().height),
        isActive: b.classList.contains('bg-[#DFFF68]') || window.getComputedStyle(b).backgroundColor.includes('223')
      }));

      // Check Advanced Toggles
      const ambientGlowEl = Array.from(panel.querySelectorAll('span')).find(s => s.textContent.trim() === 'Ambient Cinema Glow');
      const enhancedAudioEl = Array.from(panel.querySelectorAll('span')).find(s => s.textContent.trim() === 'Enhanced Audio');

      return {
        panel: {
          width: Math.round(box.width),
          height: Math.round(box.height),
          top: Math.round(box.top),
          bottom: Math.round(box.bottom),
          left: Math.round(box.left),
          right: Math.round(box.right),
          borderRadius: style.borderRadius,
          backdropFilter: style.backdropFilter,
          border: style.border,
          boxShadow: style.boxShadow,
          backgroundColor: style.backgroundColor
        },
        videoClearance: videoBox ? {
          rightClearance: Math.round(videoBox.right - box.right),
          bottomClearance: Math.round(videoBox.bottom - box.bottom),
          isInsideVideo: box.right <= videoBox.right + 2 && box.bottom <= videoBox.bottom && box.top >= videoBox.top
        } : null,
        qualityCardFound: !!hdTitle,
        captionsCardFound: !!ccTitle,
        speedCount: speedList.length,
        speedList,
        ambientGlowFound: !!ambientGlowEl,
        enhancedAudioFound: !!enhancedAudioEl
      };
    });

    console.log('Panel Metrics:', JSON.stringify(panelMetrics, null, 2));

    // 3. Capture open panel screenshot
    const openScreenshotPath = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534\\haven_watch_room_playback_settings_open.png';
    await page.screenshot({ path: openScreenshotPath });
    console.log('[STEP 3] Saved open panel screenshot to:', openScreenshotPath);

    // 4. Test Speed change interaction
    console.log('[STEP 4] Testing speed change (clicking 1.25x)...');
    const speed125Btn = await page.evaluateHandle(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.find(b => b.textContent.trim() === '1.25x');
    });
    if (speed125Btn && speed125Btn.asElement()) {
      await speed125Btn.asElement().click();
      await new Promise(r => setTimeout(r, 400));
      const newSpeed = await page.evaluate(() => {
        const video = document.querySelector('video');
        return video ? video.playbackRate : null;
      });
      console.log('Video playbackRate after clicking 1.25x:', newSpeed);
    }

    // 5. Test Quality Dropdown
    console.log('[STEP 5] Testing Quality Dropdown toggle...');
    const qualityDropdownBtn = await page.evaluateHandle(() => {
      const hdSpan = Array.from(document.querySelectorAll('span')).find(s => s.textContent.trim() === 'HD Video Quality');
      return hdSpan ? hdSpan.closest('.rounded-\\[14px\\]')?.querySelector('button') : null;
    });
    if (qualityDropdownBtn && qualityDropdownBtn.asElement()) {
      await qualityDropdownBtn.asElement().click();
      await new Promise(r => setTimeout(r, 400));
      const qualityOptionsCount = await page.evaluate(() => {
        const menuBtns = Array.from(document.querySelectorAll('.absolute.right-0 button'));
        return menuBtns.map(b => b.textContent.trim());
      });
      console.log('Quality menu options revealed:', qualityOptionsCount);

      // Capture screenshot with dropdown open
      const dropdownScreenshotPath = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534\\haven_watch_room_settings_dropdown_open.png';
      await page.screenshot({ path: dropdownScreenshotPath });
      console.log('Saved dropdown open screenshot to:', dropdownScreenshotPath);

      // Close dropdown by selecting 1080p
      const opt1080p = await page.evaluateHandle(() => {
        const btns = Array.from(document.querySelectorAll('.absolute.right-0 button'));
        return btns.find(b => b.textContent.includes('1080p'));
      });
      if (opt1080p && opt1080p.asElement()) {
        await opt1080p.asElement().click();
        await new Promise(r => setTimeout(r, 300));
      }
    }

    // 6. Test Close button
    console.log('[STEP 6] Testing Close Button (X)...');
    const closeBtn = await page.$('button[title="Close Settings"]');
    if (closeBtn) {
      await closeBtn.click();
      await new Promise(r => setTimeout(r, 400));
      const isPanelVisible = await page.evaluate(() => {
        const titleEl = Array.from(document.querySelectorAll('h4')).find(h => h.textContent.includes('Playback Settings'));
        return !!titleEl;
      });
      console.log('Is panel visible after close button click?', isPanelVisible);
      const closedScreenshotPath = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534\\haven_watch_room_playback_settings_closed.png';
      await page.screenshot({ path: closedScreenshotPath });
      console.log('Saved closed panel screenshot to:', closedScreenshotPath);
    }

    await browser.close();
    console.log('=== VERIFICATION COMPLETED CLEANLY ===');
  } catch (err) {
    console.error('Verification failed with error:', err);
    process.exit(1);
  }
})();
