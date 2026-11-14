const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  const imgPath = 'C:/Users/KARTIK/.gemini/antigravity/brain/837461a2-d8db-49b0-b36d-be50dc3fc534/.user_uploaded/media_1792504005558_9a26200d.jpg';
  const data = fs.readFileSync(imgPath).toString('base64');
  
  await page.setContent(`
    <html>
    <body style="margin:0">
      <canvas id="c" width="1024" height="640"></canvas>
      <script>
        const img = new Image();
        img.onload = () => {
          const c = document.getElementById('c');
          c.width = img.naturalWidth;
          c.height = img.naturalHeight;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0);
          window.imgDim = { w: img.naturalWidth, h: img.naturalHeight };
          window.ready = true;
        };
        img.src = 'data:image/jpeg;base64,${data}';
      </script>
    </body>
    </html>
  `);

  await page.waitForFunction('window.ready === true');
  const dim = await page.evaluate(() => window.imgDim);
  console.log('Mockup natural dimensions:', dim);

  // In the mockup (dim: 1024 x 640 or whatever it is):
  // Let's locate the 4 content cards
  // And extract their artwork cleanly
  const crops = await page.evaluate((dim) => {
    const canvas = document.getElementById('c');
    const ctx = canvas.getContext('2d');
    
    function getCrop(x, y, w, h) {
      const c2 = document.createElement('canvas');
      c2.width = w;
      c2.height = h;
      c2.getContext('2d').drawImage(canvas, x, y, w, h, 0, 0, w, h);
      return c2.toDataURL('image/jpeg', 0.95);
    }

    // Proportions in 1024 x 640:
    // Cards row starts around y = 416, height ~ 160.
    // Let's sample exact card bounds:
    // Card 1: x: 174, y: 418, w: 202, h: 122 (thumbnail part is top ~118px)
    // Card 2: x: 388, y: 418, w: 202, h: 122
    // Card 3: x: 602, y: 418, w: 202, h: 122
    // Card 4: x: 816, y: 418, w: 202, h: 122
    // Let's also crop the middle banner artwork (the entertainment room background behind Start/Join a room)
    // and the 4 poster artworks
    return {
      dim,
      // Card thumbnails (upper 120px of each card before text):
      card1: getCrop(174, 418, 204, 122),
      card2: getCrop(388, 418, 204, 122),
      card3: getCrop(602, 418, 204, 122),
      card4: getCrop(816, 418, 204, 122),
    };
  }, dim);

  const outDir = path.join(__dirname, '../public/images/watch');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  fs.writeFileSync(path.join(outDir, 'beyond_the_tide.jpg'), crops.card1.replace(/^data:image\/jpeg;base64,/, ""), 'base64');
  fs.writeFileSync(path.join(outDir, 'last_train_home.jpg'), crops.card2.replace(/^data:image\/jpeg;base64,/, ""), 'base64');
  fs.writeFileSync(path.join(outDir, 'blue_below.jpg'), crops.card3.replace(/^data:image\/jpeg;base64,/, ""), 'base64');
  fs.writeFileSync(path.join(outDir, 'afterglow.jpg'), crops.card4.replace(/^data:image\/jpeg;base64,/, ""), 'base64');

  console.log('Extracted 4 poster images to public/images/watch/');
  await browser.close();
})();
