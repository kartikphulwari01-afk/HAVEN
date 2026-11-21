const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

(async () => {
  let browser;
  try {
    console.log('=== STARTING PERSONAL VIDEO PLAYBACK VERIFICATION ===');
    browser = await puppeteer.launch({
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1672, height: 941 });

    const sampleVideoPath = path.resolve('public/videos/wild_whispers.mp4');
    console.log('Sample video file exists:', fs.existsSync(sampleVideoPath), 'Size:', fs.statSync(sampleVideoPath).size);

    // STEP 1: Navigate to /hangout/watch-together/create
    console.log('\n[STEP 1] Navigating to /hangout/watch-together/create...');
    await page.goto('http://localhost:3000/hangout/watch-together/create', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1500));

    // Upload video file
    console.log('[STEP 1.1] Attaching video file to input...');
    const fileInput = await page.$('input[type="file"]');
    if (!fileInput) throw new Error('File input not found in ChooseContentView!');
    await fileInput.uploadFile(sampleVideoPath);

    // Wait for personalMediaStore to extract metadata, generate thumbnail, and save to IndexedDB
    await new Promise(r => setTimeout(r, 2500));

    const step1Screenshot = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534\\personal_video_step1_create.png';
    await page.screenshot({ path: step1Screenshot });
    console.log('Saved Step 1 screenshot:', step1Screenshot);

    const step1Data = await page.evaluate(() => {
      const badge = document.body.textContent.includes('VIDEO SELECTED');
      const filename = document.body.textContent.includes('wild_whispers.mp4');
      const continueBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Continue to Room Settings'));
      const isContinueDisabled = continueBtn ? continueBtn.disabled : true;
      return { badge, filename, isContinueDisabled };
    });
    console.log('Step 1 evaluation:', step1Data);
    if (!step1Data.badge || !step1Data.filename || step1Data.isContinueDisabled) {
      throw new Error('Video selection did not update Card 2 properly or button is disabled!');
    }

    // STEP 2: Click Continue to Settings
    console.log('\n[STEP 2] Clicking Continue to Settings...');
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Continue to Room Settings'));
      btn.click();
    });
    await new Promise(r => setTimeout(r, 2000));

    console.log('Current URL after continue:', page.url());
    const step2Screenshot = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534\\personal_video_step2_settings.png';
    await page.screenshot({ path: step2Screenshot });
    console.log('Saved Step 2 screenshot:', step2Screenshot);

    const step2Data = await page.evaluate(() => {
      const title = document.body.textContent.includes('wild_whispers');
      const personalBadge = document.body.textContent.includes('Personal Video');
      const roomNameInput = document.querySelector('input[placeholder*="Watch Party"]');
      return {
        title,
        personalBadge,
        roomName: roomNameInput ? roomNameInput.value : null,
        url: window.location.href
      };
    });
    console.log('Step 2 evaluation:', step2Data);
    if (!step2Data.personalBadge) {
      throw new Error('Room Settings did not recognize personal video!');
    }

    // STEP 3: Click Continue to Invite Friends
    console.log('\n[STEP 3] Clicking Continue to Invite Friends...');
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Continue to Invite Friends'));
      btn.click();
    });
    await new Promise(r => setTimeout(r, 2000));

    console.log('Current URL after settings:', page.url());
    const step3Screenshot = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534\\personal_video_step3_invite.png';
    await page.screenshot({ path: step3Screenshot });
    console.log('Saved Step 3 screenshot:', step3Screenshot);

    const step3Data = await page.evaluate(() => {
      const personalBadge = document.body.textContent.includes('Personal Video');
      const title = document.body.textContent.includes('wild_whispers');
      return { personalBadge, title, url: window.location.href };
    });
    console.log('Step 3 evaluation:', step3Data);
    if (!step3Data.personalBadge) {
      throw new Error('Invite Friends did not recognize personal video!');
    }

    // STEP 4: Click Continue to Watch Room / Start Watch Party
    console.log('\n[STEP 4] Clicking Continue to Watch Room...');
    await page.evaluate(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Start Watch Party') || b.textContent.includes('Continue to Watch Room'));
      btn.click();
    });
    await new Promise(r => setTimeout(r, 3000));

    console.log('Current URL in Watch Room:', page.url());
    const step4Screenshot = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534\\personal_video_step4_room.png';
    await page.screenshot({ path: step4Screenshot });
    console.log('Saved Step 4 screenshot:', step4Screenshot);

    const step4Data = await page.evaluate(async () => {
      const video = document.querySelector('video');
      const videoSrc = video ? (video.currentSrc || video.src) : null;
      const isBlob = videoSrc ? videoSrc.startsWith('blob:') : false;
      const duration = video ? video.duration : 0;
      const paused = video ? video.paused : true;
      const title = document.body.textContent.includes('wild_whispers');
      const personalBadge = document.body.textContent.includes('Personal Video');
      const ambientActive = !!document.querySelector('.animate-pulse, [style*="radial-gradient"]');

      return {
        hasVideo: !!video,
        videoSrc,
        isBlob,
        duration,
        paused,
        title,
        personalBadge,
        ambientActive,
        url: window.location.href
      };
    });
    console.log('Step 4 Watch Room evaluation:', step4Data);

    if (!step4Data.hasVideo) throw new Error('Video element not found in Watch Room!');
    if (!step4Data.isBlob) throw new Error(`Video source is NOT a blob URL! Received: ${step4Data.videoSrc}`);
    if (!step4Data.personalBadge) throw new Error('Metadata strip does not show Personal Video!');

    // STEP 5: Regression check for catalogue item
    console.log('\n[STEP 5] Testing catalogue item regression (beyond-the-tide)...');
    await page.goto('http://localhost:3000/hangout/watch-together/room?contentId=beyond-the-tide&roomName=Beyond+the+Tide+-+Watch+Party', { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, 2000));

    const regressionScreenshot = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534\\catalogue_video_regression_room.png';
    await page.screenshot({ path: regressionScreenshot });
    console.log('Saved Catalogue Regression screenshot:', regressionScreenshot);

    const regressionData = await page.evaluate(() => {
      const video = document.querySelector('video');
      const videoSrc = video ? (video.currentSrc || video.src) : null;
      const title = document.body.textContent.includes('Beyond the Tide');
      return {
        hasVideo: !!video,
        videoSrc,
        title
      };
    });
    console.log('Catalogue Regression evaluation:', regressionData);
    if (!regressionData.hasVideo || !regressionData.title) {
      throw new Error('Catalogue item Beyond the Tide regression detected!');
    }

    console.log('\n=== ALL VERIFICATION TESTS PASSED SUCCESSFULLY! ===');
  } catch (err) {
    console.error('VERIFICATION FAILED:', err);
    process.exit(1);
  } finally {
    if (browser) await browser.close();
  }
})();
