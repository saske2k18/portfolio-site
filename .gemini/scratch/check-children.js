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
  await page.waitForTimeout(1500);
  
  // List all children in modal-body with their classes, heights, and positions
  const children = await page.evaluate(() => {
    const body = document.querySelector('#project-modal .modal-body');
    if (!body) return { error: 'Not found' };
    
    return Array.from(body.children).map((child, i) => ({
      index: i,
      tagName: child.tagName,
      className: child.className,
      offsetTop: child.offsetTop,
      offsetHeight: child.offsetHeight,
      bottomEdge: child.offsetTop + child.offsetHeight,
      marginBottom: getComputedStyle(child).marginBottom,
      innerHTML_preview: child.innerHTML.substring(0, 100),
    }));
  });
  
  console.log('Modal body children:', JSON.stringify(children, null, 2));
  
  // Also check if there's any element after modal-body
  const afterBody = await page.evaluate(() => {
    const modalContent = document.querySelector('#project-modal .modal-content');
    const children = Array.from(modalContent.children);
    return children.map((child, i) => ({
      index: i,
      tagName: child.tagName,
      id: child.id,
      className: child.className,
      offsetTop: child.offsetTop,
      offsetHeight: child.offsetHeight,
    }));
  });
  
  console.log('Modal content direct children:', JSON.stringify(afterBody, null, 2));
  
  await browser.close();
})();
