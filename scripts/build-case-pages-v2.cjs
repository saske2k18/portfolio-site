const fs = require('fs');
const path = require('path');
const { normalizeOrigin } = require('./site-config.cjs');

const root = path.resolve(__dirname, '..');
const publicDir = path.join(root, 'public');
const projects = JSON.parse(fs.readFileSync(path.join(publicDir, 'data', 'projects.json'), 'utf8'));
const origin = normalizeOrigin();
const author = {
  '@type': 'Person',
  '@id': `${origin}/#person`,
  name: 'Даниил Щербинин',
  url: `${origin}/`,
  jobTitle: 'Мультимедийный дизайнер и арт-директор',
  address: { '@type': 'PostalAddress', addressLocality: 'Москва', addressCountry: 'RU' },
  sameAs: ['https://t.me/Saske_2k18']
};

const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/gu, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));
const jsonLd = (value) => JSON.stringify(value).replace(/</gu, '\\u003c');
const yearFrom = (value) => String(value ?? '').match(/\d{4}/u)?.[0];

for (const project of projects) {
  if (project.id === 'gothic-architecture-interactive-app') {
    require('./build-gothic.cjs')(project, origin);
    continue;
  }
  if (project.id === 'smart-home-interactive-system') {
    require('./build-smart-home.cjs')(project, origin);
    continue;
  }
  const editorial = project.editorial;
  if (!editorial) throw new Error(`Missing editorial content: ${project.id}`);

  const route = `/projects/${project.id}/`;
  const pageUrl = `${origin}${route}`;
  const imageUrl = `${origin}${project.coverImage}`;
  const ogUrl = `${origin}${project.ogImage || project.coverImage}`;
  const projectIndex = projects.indexOf(project);
  const previous = projects[(projectIndex + projects.length - 1) % projects.length];
  const next = projects[(projectIndex + 1) % projects.length];
  const srcset = (project.coverVariants || []).map(v => `${escapeHtml(v.url)} ${v.width}w`).join(', ');
  const directory = path.join(publicDir, 'projects', project.id);
  const width = Number(project.coverWidth) || 1600;
  const height = Number(project.coverHeight) || 900;
  fs.mkdirSync(directory, { recursive: true });

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      author,
      {
        '@type': 'CreativeWork',
        '@id': `${pageUrl}#work`,
        name: editorial.title,
        description: editorial.summary,
        url: pageUrl,
        image: { '@type': 'ImageObject', url: imageUrl, width, height },
        creator: { '@id': `${origin}/#person` },
        dateCreated: yearFrom(project.date),
        genre: project.category,
        inLanguage: 'ru-RU'
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Портфолио', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: editorial.title, item: pageUrl }
        ]
      }
    ]
  };

  const media = editorial.demo
    ? `<figure class="case-hero-media"><video src="${escapeHtml(editorial.demo)}" poster="${escapeHtml(project.coverVariants?.find(v=>v.width===960)?.url || project.coverImage)}" controls playsinline preload="none" width="${width}" height="${height}" aria-describedby="demo-caption">${editorial.captions ? `<track kind="captions" src="${editorial.captions}" srclang="ru" label="Русские субтитры">` : ''}</video><figcaption id="demo-caption">${escapeHtml(editorial.demoCaption || 'Видеодемонстрация проекта')}</figcaption></figure>`
    : `<figure class="case-hero-media"><img src="${escapeHtml(project.coverVariants?.[0]?.url || project.coverImage)}" srcset="${srcset}" sizes="(max-width: 760px) 90vw, 1100px" alt="${escapeHtml(editorial.title)} — ключевой визуал проекта" width="${width}" height="${height}" fetchpriority="high" decoding="async"><figcaption>Ключевой визуал проекта</figcaption></figure>`;

  const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(editorial.title)} — Даниил Щербинин</title>
  <meta name="description" content="${escapeHtml(editorial.summary)}">
  <meta name="robots" content="index,follow,max-image-preview:large">
  <link rel="canonical" href="${pageUrl}">
  <meta property="og:type" content="article">
  <meta property="og:locale" content="ru_RU">
  <meta property="og:title" content="${escapeHtml(editorial.title)}">
  <meta property="og:description" content="${escapeHtml(editorial.summary)}">
  <meta property="og:url" content="${pageUrl}">
  <meta property="og:image" content="${ogUrl}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(editorial.title)} — проект Даниила Щербинина">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(editorial.title)}">
  <meta name="twitter:description" content="${escapeHtml(editorial.summary)}">
  <meta name="twitter:image" content="${ogUrl}">
  <meta name="twitter:image:alt" content="${escapeHtml(editorial.title)} — проект Даниила Щербинина">
  <meta name="theme-color" content="#f2f0e9">
  <link rel="icon" href="/favicon.ico">
  <link rel="stylesheet" href="/assets/case-route.css">
  <script type="application/ld+json">${jsonLd(structuredData)}</script>
  <style>
    *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font-family:Arial,sans-serif}a{color:inherit}
    .skip-link{position:fixed;z-index:100;top:8px;left:8px;transform:translateY(-160%);background:#fff;color:#111;padding:12px 16px}.skip-link:focus{transform:none}
    .case-overview{padding-top:45px}nav{padding:24px 6vw;border-bottom:1px solid #bbb}h1{font-size:clamp(38px,6vw,80px);line-height:1.05;letter-spacing:-.04em}
    footer{padding:35px 6vw;border-top:1px solid #bbb}.route-action{display:inline-block;background:#252a23;color:#fff;padding:18px 24px;margin:20px 0;text-decoration:none}
    .case-hero-media{margin:28px 0}.case-hero-media img,.case-hero-media video{display:block;width:100%;height:auto;background:#ddd}.case-hero-media figcaption{margin-top:8px;font-size:.85rem;opacity:.7}
    @media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">К содержанию</a>
  <nav aria-label="Навигационная цепочка"><a href="/">← Даниил Щербинин / Все проекты</a></nav>
  <main id="main-content"><article class="case-overview">
    <p class="journal-kicker">${escapeHtml(project.date)} · ${escapeHtml(editorial.context)}</p>
    <h1>${escapeHtml(editorial.title)}</h1>
    <p class="case-summary">${escapeHtml(editorial.summary)}</p>
    <dl class="case-passport"><div><dt>Роль</dt><dd>${escapeHtml(editorial.role)}</dd></div><div><dt>Статус</dt><dd>${escapeHtml(editorial.status)}</dd></div><div><dt>Формат</dt><dd>${escapeHtml({'3d':'3D-визуализация',motion:'Моушн-дизайн','ui-ux':'Дизайн интерфейсов',print:'Дизайн издания'}[project.category] || project.category)}</dd></div></dl>
    ${media}
    ${editorial.transcript ? `<p><a href="${editorial.transcript}">Текстовое сопровождение видеодемонстрации</a></p>` : ''}
    ${editorial.demoOriginal ? `<p><a href="${escapeHtml(editorial.demoOriginal)}">Видео в исходном качестве · ${(editorial.demoOriginalBytes / 1024 / 1024).toFixed(1)} МБ</a></p>` : ''}
    <div class="case-brief"><section><h2>Задача</h2><p>${escapeHtml(editorial.task)}</p></section><section><h2>Решение</h2><p>${escapeHtml(editorial.solution)}</p></section></div>
    ${editorial.steps?.length ? `<section><h2>Процесс и решения</h2><ol class="case-steps">${editorial.steps.map(step=>`<li><strong>${escapeHtml(step.title)}</strong><p>${escapeHtml(step.body)}</p></li>`).join('')}</ol></section>` : ''}
    <a class="route-action" href="/#project/${project.id}">Исследовать интерактивную версию →</a>
    <h2>${escapeHtml(editorial.result)}</h2><p>${escapeHtml(editorial.learning)}</p>
    <details><summary>Что ещё требуется проверить</summary><p>${escapeHtml(editorial.validation)}</p></details>
  </article></main>
  <nav class="case-related" aria-label="Другие проекты"><a href="/projects/${previous.id}/">← ${escapeHtml(previous.editorial.title)}</a><a href="/projects/${next.id}/">${escapeHtml(next.editorial.title)} →</a></nav>
  <footer><a href="mailto:shcherbinindaniil@gmail.com">Обсудить похожую задачу ↗</a> · <a href="https://t.me/Saske_2k18">Telegram</a></footer>
</body>
</html>`;

  fs.writeFileSync(path.join(directory, 'index.html'), html.replace(/  <style>[\s\S]*?<\/style>/u, '').replace(/[ \t]+$/gmu, ''));
}

const routes = ['/', ...projects.map((project) => `/projects/${project.id}/`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map((route) => `<url><loc>${origin}${route}</loc></url>`).join('')}</urlset>\n`;
const sitemapPath = path.join(publicDir, 'sitemap.xml');
if (!fs.existsSync(sitemapPath) || fs.readFileSync(sitemapPath, 'utf8') !== sitemap) {
  fs.writeFileSync(sitemapPath, sitemap);
}
console.log(`Generated ${projects.length} static case pages and sitemap for ${origin}.`);
