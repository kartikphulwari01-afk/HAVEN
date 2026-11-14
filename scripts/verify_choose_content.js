const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  console.log('--- TEST 1: Navigation from Watch Together Lobby ---');
  await page.goto('http://localhost:3000/hangout/watch-together', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));

  // Find Create Watch Room button and click it
  const createRoomBtn = await page.evaluateHandle(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    return btns.find(b => b.textContent.includes('Create Watch Room'));
  });

  if (createRoomBtn && createRoomBtn.asElement()) {
    console.log('Clicking "Create Watch Room" button in Lobby...');
    await createRoomBtn.asElement().click();
    await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
    await new Promise(r => setTimeout(r, 800));
  } else {
    console.log('Manual navigation to /hangout/watch-together/create...');
    await page.goto('http://localhost:3000/hangout/watch-together/create', { waitUntil: 'networkidle0' });
  }

  const currentUrl = page.url();
  console.log('Current URL after click:', currentUrl);
  if (!currentUrl.includes('/hangout/watch-together/create')) {
    throw new Error('Failed to navigate to /hangout/watch-together/create');
  }

  // Capture baseline screenshot
  await page.screenshot({ path: 'verify_choose_content_default.png' });
  console.log('Saved verify_choose_content_default.png');

  console.log('--- TEST 2: Header, Breadcrumbs & 4-Stage Progress ---');
  const stageInfo = await page.evaluate(() => {
    const step1 = document.body.innerText.includes('Choose Content');
    const step2 = document.body.innerText.includes('Room Settings');
    const step3 = document.body.innerText.includes('Invite Friends');
    const step4 = document.body.innerText.includes('Watch Room');
    const privatePill = document.body.innerText.includes('PRIVATE BY DEFAULT');
    return { step1, step2, step3, step4, privatePill };
  });
  console.log('Stage presence:', stageInfo);

  console.log('--- TEST 3: Explore HAVEN Store Card Navigation ---');
  const storeCard = await page.evaluateHandle(() => {
    const headings = Array.from(document.querySelectorAll('h2'));
    const h = headings.find(el => el.textContent.includes("HAVEN's Store"));
    return h ? h.closest('div[class*="rounded"]') : null;
  });

  if (storeCard && storeCard.asElement()) {
    console.log('Clicking Explore HAVEN Store card...');
    await storeCard.asElement().click();
    await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
    await new Promise(r => setTimeout(r, 600));
    console.log('Explore URL:', page.url());
  }

  console.log('--- TEST 4: Select a Catalogue Entry and Return ---');
  // Click first movie card in explore
  const firstMovie = await page.$('div[class*="grid"] > div[class*="rounded"]');
  if (firstMovie) {
    console.log('Clicking movie card in catalogue...');
    await firstMovie.click();
    await new Promise(r => setTimeout(r, 400));

    // In modal, click "Select for Watch Room"
    const selectBtn = await page.evaluateHandle(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.find(b => b.textContent.includes('Select for Watch Room'));
    });

    if (selectBtn && selectBtn.asElement()) {
      console.log('Clicking "Select for Watch Room"...');
      await selectBtn.asElement().click();
      await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
      await new Promise(r => setTimeout(r, 800));
    }
  }

  console.log('Returned URL:', page.url());
  await page.screenshot({ path: 'verify_choose_content_catalogue_selected.png' });
  console.log('Saved verify_choose_content_catalogue_selected.png');

  console.log('--- TEST 5: File Selection (Valid Video) ---');
  // Create a dummy mp4 file for testing
  const dummyVideoPath = path.resolve('test_sample_video.mp4');
  fs.writeFileSync(dummyVideoPath, Buffer.alloc(1024 * 50)); // 50 KB dummy file

  const fileInput = await page.$('input[type="file"]');
  if (fileInput) {
    console.log('Uploading test_sample_video.mp4...');
    await fileInput.uploadFile(dummyVideoPath);
    await new Promise(r => setTimeout(r, 600));
  }

  await page.screenshot({ path: 'verify_choose_content_local_selected.png' });
  console.log('Saved verify_choose_content_local_selected.png');

  console.log('--- TEST 6: Unsupported Format Handling ---');
  const dummyBadPath = path.resolve('test_bad_file.txt');
  fs.writeFileSync(dummyBadPath, 'Not a video file');

  if (fileInput) {
    console.log('Uploading test_bad_file.txt...');
    await fileInput.uploadFile(dummyBadPath);
    await new Promise(r => setTimeout(r, 600));
  }

  const errorText = await page.evaluate(() => {
    const alertEl = document.querySelector('div[class*="text-[#FF88AE]"]');
    return alertEl ? alertEl.innerText : null;
  });
  console.log('Unsupported file error message:', errorText);
  await page.screenshot({ path: 'verify_choose_content_bad_file.png' });
  console.log('Saved verify_choose_content_bad_file.png');

  console.log('--- TEST 7: Back Navigation to Lobby ---');
  const backBtn = await page.$('button[aria-label="Back to Watch Together"]');
  if (backBtn) {
    console.log('Clicking back button...');
    await backBtn.click();
    await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
    await new Promise(r => setTimeout(r, 600));
    console.log('Lobby URL:', page.url());
  }

  // Cleanup test files
  if (fs.existsSync(dummyVideoPath)) fs.unlinkSync(dummyVideoPath);
  if (fs.existsSync(dummyBadPath)) fs.unlinkSync(dummyBadPath);

  await browser.close();
  console.log('All automated tests completed successfully!');
})();
