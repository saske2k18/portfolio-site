const { chromium } = require('playwright');

const TARGET_URL = 'http://localhost:3000';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1920, height: 1080 });
  
  // Use cache-busting
  await page.goto(TARGET_URL + '?v=' + Date.now(), { waitUntil: 'networkidle', timeout: 15000 });
  
  // Click on the first project
  await page.waitForSelector('.project-visual-column', { timeout: 10000 });
  await page.click('.project-visual-column');
  await page.waitForSelector('.modal-overlay.active', { timeout: 5000 });
  await page.waitForTimeout(2000);
  
  // Check: scroll to bottom
  await page.evaluate(() => {
    const mc = document.querySelector('#project-modal .modal-content');
    mc.scrollTop = mc.scrollHeight;
  });
  await page.waitForTimeout(500);
  
  // Take screenshot at bottom
  await page.screenshot({ path: 'd:/Portfolio_site — копия/.gemini/scratch/fixed-bottom.png' });
  
  // Measure the space
  const info = await page.evaluate(() => {
    const mc = document.querySelector('#project-modal .modal-content');
    const body = document.querySelector('#project-modal .modal-body');
    const lastChild = body.lastElementChild;
    const closingSection = lastChild.querySelector('.project-closing-section');
    const closingCard = lastChild.querySelector('.closing-card');
    
    return {
      scrollHeight: mc.scrollHeight,
      clientHeight: mc.clientHeight,
      maxScroll: mc.scrollHeight - mc.clientHeight,
      scrollTop: mc.scrollTop,
      lastChild: {
        className: lastChild.className,
        offsetTop: lastChild.offsetTop,
        offsetHeight: lastChild.offsetHeight,
        minHeight: getComputedStyle(lastChild).minHeight,
        display: getComputedStyle(lastChild).display,
        justifyContent: getComputedStyle(lastChild).justifyContent,
      },
      closingSection: closingSection ? {
        offsetHeight: closingSection.offsetHeight,
      } : null,
      closingCard: closingCard ? {
        offsetHeight: closingCard.offsetHeight,
        bottomRelativeToParent: closingCard.offsetTop + closingCard.offsetHeight,
      } : null,
      // Check: is the contacts card at the bottom of the viewport?
      contactsBottomVsViewport: (() => {
        if (closingCard) {
          const rect = closingCard.getBoundingClientRect();
          return {
            cardBottom: rect.bottom,
            viewportHeight: window.innerHeight,
            diff: rect.bottom - window.innerHeight,
          };
        }
        return null;
      })(),
    };
  });
  
  console.log('Fixed measurements:', JSON.stringify(info, null, 2));
  
  if (info.contactsBottomVsViewport) {
    const diff = info.contactsBottomVsViewport.diff;
    if (Math.abs(diff) < 50) {
      console.log(`✅ Contacts card bottom is ${diff}px from viewport bottom — page ends cleanly!`);
    } else {
      console.log(`❌ Contacts card bottom is ${diff}px from viewport bottom — still has empty space`);
    }
  }
  
  await browser.close();
})();
