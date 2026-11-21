const puppeteer = require('puppeteer-core');
const path = require('path');

(async () => {
  try {
    const browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1672, height: 941 });

    const targetUrl = 'http://localhost:3000/hangout/watch-together/room?contentId=last-train-home&roomName=Last+Train+Home+-+Watch+Party';
    console.log('Navigating to', targetUrl);
    await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 2000));

    // Measure Header Elements
    const headerMetrics = await page.evaluate(() => {
      // 1. Back button
      const backBtn = document.querySelector('header button[title="Back to Invite Friends"]');
      const backBtnBox = backBtn ? backBtn.getBoundingClientRect() : null;
      const backSvg = backBtn ? backBtn.querySelector('svg') : null;
      const backSvgBox = backSvg ? backSvg.getBoundingClientRect() : null;

      // 2. Watch Room Title
      const titleSpan = Array.from(document.querySelectorAll('header span')).find(s => s.textContent.trim() === 'Watch Room');
      let titleComputed = null;
      let titleBox = null;
      if (titleSpan) {
        const cs = window.getComputedStyle(titleSpan);
        titleComputed = {
          fontSize: cs.fontSize,
          fontWeight: cs.fontWeight,
          fontFamily: cs.fontFamily,
          lineHeight: cs.lineHeight
        };
        titleBox = titleSpan.getBoundingClientRect();
      }

      // 3. Clapperboard badge
      const clapperBadge = titleSpan ? titleSpan.closest('.flex.items-center')?.previousElementSibling : null;
      const clapperBox = clapperBadge ? clapperBadge.getBoundingClientRect() : null;

      // 4. Top-right action buttons
      // Find buttons/divs in the right action group
      const headerRight = document.querySelector('header > div:last-child');
      const actionItems = headerRight ? Array.from(headerRight.children).map(child => {
        const box = child.getBoundingClientRect();
        return {
          text: child.textContent.replace(/\s+/g, ' ').trim(),
          width: Math.round(box.width),
          height: Math.round(box.height),
          className: child.className
        };
      }) : [];

      // 5. 10-Second Skip Buttons
      const rewindBtn = document.querySelector('button[title="Rewind 10s"]');
      const rewindBox = rewindBtn ? rewindBtn.getBoundingClientRect() : null;
      const rewindSvg = rewindBtn ? rewindBtn.querySelector('svg') : null;
      const rewindSvgBox = rewindSvg ? rewindSvg.getBoundingClientRect() : null;

      const forwardBtn = document.querySelector('button[title="Forward 10s"]');
      const forwardBox = forwardBtn ? forwardBtn.getBoundingClientRect() : null;
      const forwardSvg = forwardBtn ? forwardBtn.querySelector('svg') : null;
      const forwardSvgBox = forwardSvg ? forwardSvg.getBoundingClientRect() : null;

      return {
        backButton: {
          width: backBtnBox ? Math.round(backBtnBox.width) : null,
          height: backBtnBox ? Math.round(backBtnBox.height) : null,
          iconWidth: backSvgBox ? Math.round(backSvgBox.width) : null,
          iconHeight: backSvgBox ? Math.round(backSvgBox.height) : null
        },
        watchRoomTitle: {
          computed: titleComputed,
          box: titleBox ? { width: Math.round(titleBox.width), height: Math.round(titleBox.height) } : null,
          clapperBox: clapperBox ? { width: Math.round(clapperBox.width), height: Math.round(clapperBox.height) } : null
        },
        actionItems,
        skipControls: {
          rewind: {
            width: rewindBox ? Math.round(rewindBox.width) : null,
            height: rewindBox ? Math.round(rewindBox.height) : null,
            iconWidth: rewindSvgBox ? Math.round(rewindSvgBox.width) : null,
            iconHeight: rewindSvgBox ? Math.round(rewindSvgBox.height) : null
          },
          forward: {
            width: forwardBox ? Math.round(forwardBox.width) : null,
            height: forwardBox ? Math.round(forwardBox.height) : null,
            iconWidth: forwardSvgBox ? Math.round(forwardSvgBox.width) : null,
            iconHeight: forwardSvgBox ? Math.round(forwardSvgBox.height) : null
          }
        }
      };
    });

    console.log('=== MEASURED METRICS ===');
    console.log(JSON.stringify(headerMetrics, null, 2));

    const artifactPath = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534\\haven_watch_room_size_correction.png';
    await page.screenshot({ path: artifactPath, fullPage: false });
    console.log('Screenshot saved to:', artifactPath);

    await browser.close();
    console.log('Browser closed cleanly.');
  } catch (err) {
    console.error('Error during verification:', err);
    process.exit(1);
  }
})();
