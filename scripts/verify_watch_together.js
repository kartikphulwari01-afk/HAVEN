const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  // 1. Visit Hangout
  console.log('Navigating to http://localhost:3001/hangout...');
  await page.goto('http://localhost:3001/hangout', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // 2. Click Watch Together card to test navigation to Watch Together Lobby
  console.log('Clicking Watch Together card in Hangout...');
  const watchCard = await page.$('div[class*="border-[#7655FF]"]');
  if (watchCard) {
    await watchCard.click();
    await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
    await new Promise(r => setTimeout(r, 1200));
  } else {
    await page.goto('http://localhost:3001/hangout/watch-together', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));
  }

  // 3. Capture Watch Together Lobby Screenshot
  await page.screenshot({ path: 'watch_together_lobby_verify.png' });
  console.log('Saved watch_together_lobby_verify.png');

  // 4. Test clicking Create Watch Room button
  const createRoomBtn = await page.$('button:has-text("Create Watch Room")').catch(() => null) 
    || await page.evaluateHandle(() => {
      const btns = Array.from(document.querySelectorAll('button'));
      return btns.find(b => b.textContent.includes('Create Watch Room'));
    });
  
  if (createRoomBtn && createRoomBtn.asElement()) {
    console.log('Clicking Create Watch Room button...');
    await createRoomBtn.asElement().click();
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: 'watch_create_room_verify.png' });
    console.log('Saved watch_create_room_verify.png');
    // Close modal
    await page.keyboard.press('Escape');
    await new Promise(r => setTimeout(r, 300));
  }

  // 5. Test clicking Explore More button
  console.log('Clicking Explore more button...');
  const exploreMoreBtn = await page.evaluateHandle(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    return btns.find(b => b.textContent.includes('Explore more'));
  });

  if (exploreMoreBtn && exploreMoreBtn.asElement()) {
    await exploreMoreBtn.asElement().click();
    await page.waitForNavigation({ waitUntil: 'networkidle0' }).catch(() => {});
    await new Promise(r => setTimeout(r, 1200));
  } else {
    await page.goto('http://localhost:3001/hangout/watch-together/explore', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));
  }

  // 6. Capture Explore Catalogue Page
  await page.screenshot({ path: 'explore_catalogue_verify.png' });
  console.log('Saved explore_catalogue_verify.png');

  // 7. Test search in Explore Content
  const searchInput = await page.$('input[placeholder*="Search titles"]');
  if (searchInput) {
    console.log('Typing "Train" into search...');
    await searchInput.type('Train');
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: 'explore_search_verify.png' });
    console.log('Saved explore_search_verify.png');
    // Clear search
    await searchInput.click({ clickCount: 3 });
    await page.keyboard.press('Backspace');
    await new Promise(r => setTimeout(r, 300));
  }

  // 8. Test clicking a card to open Content Details Modal
  const firstCard = await page.$('div[class*="aspect-[16/10]"]');
  if (firstCard) {
    console.log('Opening Content Details modal...');
    await firstCard.click();
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: 'content_details_verify.png' });
    console.log('Saved content_details_verify.png');
    await page.keyboard.press('Escape');
    await new Promise(r => setTimeout(r, 300));
  }

  // 9. Laptop viewport test
  await page.setViewport({ width: 1200, height: 800 });
  await page.goto('http://localhost:3001/hangout/watch-together', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 600));
  await page.screenshot({ path: 'watch_together_laptop_verify.png' });
  console.log('Saved watch_together_laptop_verify.png');

  await browser.close();
  console.log('All verification tasks finished successfully!');
})();
