const { chromium } = require('playwright');

const TARGET_URL = 'http://localhost:3000';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1920, height: 1080 });
  
  await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 15000 });
  console.log('Page loaded:', await page.title());

  // Click on the first project (gothic)
  await page.waitForSelector('.project-visual-column', { timeout: 10000 });
  const firstProject = await page.$('.project-visual-column');
  await firstProject.click();
  
  // Wait for modal to open
  await page.waitForSelector('.modal-overlay.active', { timeout: 5000 });
  console.log('Modal opened');
  
  // Wait a bit for content to render
  await page.waitForTimeout(1500);
  
  // Measure the modal content dimensions
  const measurements = await page.evaluate(() => {
    const modalContent = document.querySelector('#project-modal .modal-content');
    const modalBody = document.querySelector('#project-modal .modal-body');
    
    if (!modalContent || !modalBody) return { error: 'Elements not found' };
    
    const modalContentRect = modalContent.getBoundingClientRect();
    const modalBodyRect = modalBody.getBoundingClientRect();
    
    // Get all child blocks
    const children = Array.from(modalBody.children);
    const lastChild = children[children.length - 1];
    const lastChildRect = lastChild ? lastChild.getBoundingClientRect() : null;
    
    // Get computed styles
    const modalBodyStyles = getComputedStyle(modalBody);
    const modalContentStyles = getComputedStyle(modalContent);
    
    return {
      modalContent: {
        clientHeight: modalContent.clientHeight,
        scrollHeight: modalContent.scrollHeight,
        scrollTop: modalContent.scrollTop,
        maxScroll: modalContent.scrollHeight - modalContent.clientHeight,
      },
      modalBody: {
        offsetHeight: modalBody.offsetHeight,
        scrollHeight: modalBody.scrollHeight,
        paddingTop: modalBodyStyles.paddingTop,
        paddingBottom: modalBodyStyles.paddingBottom,
        marginBottom: modalBodyStyles.marginBottom,
      },
      childCount: children.length,
      lastChild: lastChild ? {
        className: lastChild.className,
        offsetTop: lastChild.offsetTop,
        offsetHeight: lastChild.offsetHeight,
        bottomEdge: lastChild.offsetTop + lastChild.offsetHeight,
      } : null,
      lastChildInner: lastChild ? (() => {
        const inner = lastChild.querySelector('.project-closing-section') || lastChild.querySelector('.closing-card');
        if (inner) {
          return {
            className: inner.className,
            offsetHeight: inner.offsetHeight,
          };
        }
        return null;
      })() : null,
      emptySpace: modalContent.scrollHeight - (lastChild ? (lastChild.offsetTop + lastChild.offsetHeight) : 0),
      totalScrollableHeight: modalContent.scrollHeight,
    };
  });
  
  console.log('Modal measurements:', JSON.stringify(measurements, null, 2));
  
  // Now scroll to the bottom and take a screenshot
  await page.evaluate(() => {
    const mc = document.querySelector('#project-modal .modal-content');
    mc.scrollTop = mc.scrollHeight;
  });
  await page.waitForTimeout(500);
  
  await page.screenshot({ path: 'd:/Portfolio_site — копия/.gemini/scratch/modal-bottom.png' });
  console.log('Screenshot of modal bottom saved');
  
  await browser.close();
})();
