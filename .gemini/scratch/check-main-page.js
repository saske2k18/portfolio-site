const { chromium } = require('playwright');

const TARGET_URL = 'http://localhost:3000';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1920, height: 1080 });
  
  await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 15000 });
  
  // Wait for projects to render
  await page.waitForSelector('.project-visual-item', { timeout: 10000 });
  await page.waitForTimeout(1000);
  
  const mainPageInfo = await page.evaluate(() => {
    const body = document.body;
    const html = document.documentElement;
    const grid = document.getElementById('portfolio-grid');
    const visualItems = document.querySelectorAll('.project-visual-item');
    
    const gridStyles = grid ? getComputedStyle(grid) : null;
    
    return {
      bodyHeight: body.scrollHeight,
      htmlScrollHeight: html.scrollHeight,
      windowInnerHeight: window.innerHeight,
      maxScroll: html.scrollHeight - window.innerHeight,
      grid: grid ? {
        offsetTop: grid.offsetTop,
        offsetHeight: grid.offsetHeight,
        scrollHeight: grid.scrollHeight,
        paddingTop: gridStyles.paddingTop,
        paddingBottom: gridStyles.paddingBottom,
      } : null,
      projectCount: visualItems.length,
      projects: Array.from(visualItems).map((item, i) => ({
        index: i,
        id: item.dataset.id,
        offsetTop: item.offsetTop,
        offsetHeight: item.offsetHeight,
        bottomEdge: item.offsetTop + item.offsetHeight,
      })),
      lastProjectBottom: visualItems.length > 0 ? 
        visualItems[visualItems.length - 1].offsetTop + visualItems[visualItems.length - 1].offsetHeight : 0,
      emptySpaceAfterLastProject: grid ? 
        (grid.offsetTop + grid.offsetHeight) - 
        (visualItems.length > 0 ? 
          visualItems[visualItems.length - 1].offsetTop + visualItems[visualItems.length - 1].offsetHeight : 0) : 0,
      totalPageHeight: html.scrollHeight,
    };
  });
  
  console.log('Main page measurements:', JSON.stringify(mainPageInfo, null, 2));
  
  // Scroll to bottom and take screenshot
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'd:/Portfolio_site — копия/.gemini/scratch/main-page-bottom.png' });
  console.log('Screenshot of main page bottom saved');
  
  await browser.close();
})();
