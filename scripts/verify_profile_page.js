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

  // 1. Exact viewport of Image 1 / Image 2 (1024 x 575)
  await page.setViewport({ width: 1024, height: 575, deviceScaleFactor: 1 });
  console.log('Navigating to http://localhost:3000/profile ...');
  await page.goto('http://localhost:3000/profile', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 1200));

  const path1024 = path.join(artifactDir, 'haven_profile_corrected_1024.png');
  await page.screenshot({ path: path1024 });
  console.log('Captured 1024x575:', path1024);

  // 2. Standard desktop viewport (1440 x 860)
  await page.setViewport({ width: 1440, height: 860, deviceScaleFactor: 1 });
  await new Promise(r => setTimeout(r, 800));
  const path1440 = path.join(artifactDir, 'haven_profile_corrected_1440.png');
  await page.screenshot({ path: path1440 });
  console.log('Captured 1440x860:', path1440);

  // 3. Widescreen desktop viewport (1680 x 945)
  await page.setViewport({ width: 1680, height: 945, deviceScaleFactor: 1 });
  await new Promise(r => setTimeout(r, 800));
  const path1680 = path.join(artifactDir, 'haven_profile_corrected_1680.png');
  await page.screenshot({ path: path1680 });
  console.log('Captured 1680x945:', path1680);

  await browser.close();
  console.log('All verification captures complete!');
}

capture().catch(err => {
  console.error('Error during capture:', err);
  process.exit(1);
});
