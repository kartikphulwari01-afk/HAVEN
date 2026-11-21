const puppeteer = require('puppeteer-core');
const path = require('path');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const artifactDir = 'C:\\Users\\KARTIK\\.gemini\\antigravity\\brain\\837461a2-d8db-49b0-b36d-be50dc3fc534';

async function capture() {
  const browser = await puppeteer.launch({
    executablePath: chromePath,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 860, deviceScaleFactor: 1 });

  console.log('Navigating to http://localhost:3000/profile ...');
  await page.goto('http://localhost:3000/profile', { waitUntil: 'networkidle2' });

  // Wait a moment for any client animations / images to settle
  await new Promise(r => setTimeout(r, 1500));

  // 1. Capture primary desktop view
  const primaryPath = path.join(artifactDir, 'haven_profile_desktop_1440.png');
  await page.screenshot({ path: primaryPath });
  console.log('Captured:', primaryPath);

  // 2. Set viewport to 1680x945 (widescreen target)
  await page.setViewport({ width: 1680, height: 945, deviceScaleFactor: 1 });
  await new Promise(r => setTimeout(r, 500));
  const widePath = path.join(artifactDir, 'haven_profile_desktop_1680.png');
  await page.screenshot({ path: widePath });
  console.log('Captured:', widePath);

  // 3. Test Fans modal
  const fansButton = await page.$('button[title="View Fans list"]');
  if (fansButton) {
    await fansButton.click();
    await new Promise(r => setTimeout(r, 500));
    const fansModalPath = path.join(artifactDir, 'haven_profile_fans_modal.png');
    await page.screenshot({ path: fansModalPath });
    console.log('Captured:', fansModalPath);

    // Close modal
    const closeBtn = await page.$('button svg.lucide-x');
    if (closeBtn) await closeBtn.click();
    await new Promise(r => setTimeout(r, 300));
  }

  // 4. Test Edit Profile modal
  const editButtons = await page.$$('button');
  for (const btn of editButtons) {
    const text = await page.evaluate(el => el.textContent, btn);
    if (text && text.includes('Edit Profile')) {
      await btn.click();
      await new Promise(r => setTimeout(r, 600));
      const editModalPath = path.join(artifactDir, 'haven_profile_edit_modal.png');
      await page.screenshot({ path: editModalPath });
      console.log('Captured:', editModalPath);
      break;
    }
  }

  await browser.close();
  console.log('Verification capture complete!');
}

capture().catch(err => {
  console.error('Error during capture:', err);
  process.exit(1);
});
