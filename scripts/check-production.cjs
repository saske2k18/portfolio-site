const { normalizeOrigin } = require('./site-config.cjs');
const projects = require('../public/data/projects.json');
const aliases = require('../src/project-aliases.json');

async function get(origin, route, contentType) {
  const response = await fetch(`${origin}${route}`, { redirect: 'follow', signal: AbortSignal.timeout(15000) });
  if (response.status !== 200 || new URL(response.url).origin !== origin) {
    throw new Error(`Production check failed: ${response.status} ${response.url}`);
  }
  if (!response.headers.get('content-type')?.includes(contentType)) {
    throw new Error(`Unexpected content type: ${response.url}`);
  }
  let body;
  if (contentType === 'application/pdf') {
    const reader = response.body.getReader();
    const prefix = [];
    while (prefix.length < 5) {
      const chunk = await reader.read();
      if (chunk.done) break;
      prefix.push(...chunk.value.subarray(0, 5 - prefix.length));
    }
    await reader.cancel();
    body = Buffer.from(prefix).toString('ascii');
  } else {
    body = await response.text();
  }
  if (/DEPLOYMENT_NOT_FOUND/u.test(body)) throw new Error(`Missing deployment: ${response.url}`);
  console.log(`PASS ${response.status} ${route}`);
  return body;
}

async function main() {
  const canonicalOrigin = normalizeOrigin();
  const origin = process.env.CHECK_ORIGIN ? normalizeOrigin(process.env.CHECK_ORIGIN) : canonicalOrigin;
  const body = await get(origin, '/', 'text/html');
  if (!body.includes('Даниил Щербинин')) {
    throw new Error(`Production page does not contain the expected portfolio identity: ${origin}`);
  }
  const routes = ['/', '/en/', ...projects.flatMap((project) => [`/projects/${project.id}/`, `/en/projects/${project.id}/`])];
  for (const route of routes) {
    const html = route === '/' ? body : await get(origin, route, 'text/html');
    const canonical = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)/iu)?.[1];
    if (canonical !== `${canonicalOrigin}${route}` || !/<h1\b/iu.test(html)) {
      throw new Error(`Missing heading or incorrect canonical: ${route} (${canonical})`);
    }
  }
  const catalog=JSON.parse(await get(origin,'/data/projects.json','application/json'));
  if(!Array.isArray(catalog)||JSON.stringify(catalog.map(p=>[p.id,p.coverImage]))!==JSON.stringify(projects.map(p=>[p.id,p.coverImage]))){
    throw new Error('Public projects or cover images differ from the current build');
  }
  for(const lang of ['','/en']){
    for(const [old,parent] of Object.entries(aliases)){
      const from=`${lang}/projects/${old}/`;
      const to=`${origin}${lang}/projects/${parent}/#${old}`;
      const response=await fetch(origin+from,{redirect:'manual',signal:AbortSignal.timeout(15000)});
      const href=response.headers.get('location');
      await response.body?.cancel();
      if(response.status!==308||!href||new URL(href,origin).href!==to){
        throw new Error(`Expected 308 from ${from} to ${to}, received ${response.status} ${href}`);
      }
      console.log(`PASS 308 ${from}`);
    }
    const retired=lang+'/projects/shcherbinka-facade/';
    const removed=await fetch(origin+retired,{redirect:'manual',signal:AbortSignal.timeout(15000)});
    await removed.body?.cancel();
    if(removed.status!==404)throw new Error('Retired work is still reachable at '+retired);
    console.log(`PASS 404 ${retired}`);
  }
  const sitemap = await get(origin, '/sitemap.xml', 'xml');
  for (const route of routes) {
    if (!sitemap.includes(`<loc>${canonicalOrigin}${route}</loc>`)) throw new Error(`Sitemap missing ${route}`);
  }
  const robots = await get(origin, '/robots.txt', 'text/plain');
  if (!robots.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`) || /^Disallow:\s*\/\s*$/imu.test(robots)) {
    throw new Error('Robots blocks indexing or references an incorrect sitemap');
  }
  for (const route of ['/selected-works.pdf', '/en/selected-works.pdf', '/media/vniizht-catalog.pdf']) {
    const pdf = await get(origin, route, 'application/pdf');
    if (!pdf.startsWith('%PDF-')) throw new Error(`Invalid PDF: ${route}`);
  }
  const missing = await fetch(`${origin}/definitely-missing-release-check`, { signal: AbortSignal.timeout(15000) });
  if (missing.status !== 404 || !(await missing.text()).includes('Вернуться к работам')) {
    throw new Error('Unknown URLs must return the branded page with HTTP 404');
  }
  console.log(`Production check passed: ${origin} (${routes.length} pages, project data, 8 redirects, sitemap, robots, 3 PDFs, branded 404)`);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
