const { chromium } = require('playwright');

const TARGET_URL = 'http://localhost:3000';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1920, height: 1080 });
  
  await page.goto(TARGET_URL + '?v=' + Date.now(), { waitUntil: 'networkidle', timeout: 15000 });
  
  // Click on the SECOND project
  await page.waitForSelector('.project-visual-column', { timeout: 10000 });
  const projects = await page.$$('.project-visual-column');
  if (projects.length >= 2) {
    // Scroll to the second project first  
    await page.evaluate(() => window.scrollTo(0, 800));
    await page.waitForTimeout(500);
    await projects[1].click();
    await page.waitForSelector('.modal-overlay.active', { timeout: 5000 });
    await page.waitForTimeout(2000);
    
    // Scroll to bottom
    await page.evaluate(() => {
      const mc = document.querySelector('#project-modal .modal-content');
      mc.scrollTop = mc.scrollHeight;
    });
    await page.waitForTimeout(500);
    
    await page.screenshot({ path: 'd:/Portfolio_site — копия/.gemini/scratch/second-project-bottom.png' });
    console.log('Screenshot of second project bottom saved');
    
    const info = await page.evaluate(() => {
      const mc = document.querySelector('#project-modal .modal-content');
      const body = document.querySelector('#project-modal .modal-body');
      const lastChild = body.lastElementChild;
      
      return {
        lastChild: {
          className: lastChild.className,
          offsetHeight: lastChild.offsetHeight,
          innerHTML_preview: lastChild.innerHTML.substring(0, 200),
        },
        scrollHeight: mc.scrollHeight,
        clientHeight: mc.clientHeight,
      };
    });
    
    console.log('Second project info:', JSON.stringify(info, null, 2));
  }
  
  await browser.close();
})();
