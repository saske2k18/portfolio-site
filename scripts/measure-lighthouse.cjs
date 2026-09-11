const fs = require('fs');
const path = require('path');
async function main() {
  const { default: lighthouse } = await import('lighthouse');
  const { launch } = await import('lighthouse/node_modules/chrome-launcher/dist/index.js');
  const output = path.resolve('artifacts', process.argv[3] || 'lighthouse-current.json');
  let extraHeaders;
  if (process.env.LH_SHARE_URL) {
    const auth = await fetch(process.env.LH_SHARE_URL, { redirect: 'manual' });
    extraHeaders = { Cookie: auth.headers.getSetCookie().map(value => value.split(';')[0]).join('; ') };
  }
  fs.mkdirSync(path.resolve('artifacts/lighthouse-profile'), { recursive: true });
  const chrome = await launch({ chromeFlags: ['--headless', '--no-sandbox', '--disable-gpu'], userDataDir: path.resolve('artifacts/lighthouse-profile') });
  try {
    const result = await lighthouse(process.argv[2] || 'http://127.0.0.1:3000/', { port: chrome.port, output:'json', extraHeaders, onlyCategories:['performance','accessibility','best-practices','seo'] });
    if (extraHeaders) result.lhr.configSettings.extraHeaders = { Cookie: '[redacted]' };
    fs.writeFileSync(output, JSON.stringify(result.lhr));
    if (result.lhr.runtimeError) throw new Error(result.lhr.runtimeError.message);
    console.log(JSON.stringify({url:result.lhr.finalDisplayedUrl,scores:Object.fromEntries(Object.entries(result.lhr.categories).map(([k,v])=>[k,v.score])),LCP:result.lhr.audits['largest-contentful-paint'].numericValue,CLS:result.lhr.audits['cumulative-layout-shift'].numericValue,TBT:result.lhr.audits['total-blocking-time'].numericValue}));
  } finally { await chrome.kill(); }
}
main().catch(error=>{console.error(error);process.exitCode=1});
