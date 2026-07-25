const { chromium } = require('playwright');

const TARGET_URL = 'http://localhost:3000';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1920, height: 1080 });
  
  await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 15000 });
  
  // Click on the first project
  await page.waitForSelector('.project-visual-column', { timeout: 10000 });
  await page.click('.project-visual-column');
  await page.waitForSelector('.modal-overlay.active', { timeout: 5000 });
  await page.waitForTimeout(2000);
  
  // Scroll modal to the very bottom
  await page.evaluate(() => {
    const mc = document.querySelector('#project-modal .modal-content');
    mc.scrollTop = mc.scrollHeight;
  });
  await page.waitForTimeout(500);
  
  // Take screenshot
  await page.screenshot({ path: 'd:/Portfolio_site — копия/.gemini/scratch/modal-scrolled-bottom.png' });
  console.log('Screenshot 1: Modal scrolled to absolute bottom');
  
  // Now scroll so the contacts card is at the top of the viewport
  await page.evaluate(() => {
    const mc = document.querySelector('#project-modal .modal-content');
    const body = document.querySelector('#project-modal .modal-body');
    const lastChild = body.lastElementChild;
    mc.scrollTop = lastChild.offsetTop;
  });
  await page.waitForTimeout(500);
  
  await page.screenshot({ path: 'd:/Portfolio_site — копия/.gemini/scratch/modal-contacts-top.png' });
  console.log('Screenshot 2: Contacts card at top of viewport');
  
  // Check if there's space visible below the contacts card when it's at viewport top
  const spaceCheck = await page.evaluate(() => {
    const mc = document.querySelector('#project-modal .modal-content');
    const body = document.querySelector('#project-modal .modal-body');
    const lastChild = body.lastElementChild;
    
    return {
      scrollTop: mc.scrollTop,
      maxScroll: mc.scrollHeight - mc.clientHeight,
      lastChildHeight: lastChild.offsetHeight,
      viewportHeight: mc.clientHeight,
      spaceBelow: mc.clientHeight - lastChild.offsetHeight,
    };
  });
  
  console.log('Space check:', JSON.stringify(spaceCheck, null, 2));
  console.log(`When contacts card is at viewport top, there is ${spaceCheck.spaceBelow}px of empty space below it.`);
  console.log(`That's ${(spaceCheck.spaceBelow / spaceCheck.viewportHeight * 100).toFixed(1)}% of the viewport.`);
  
  await browser.close();
})();
