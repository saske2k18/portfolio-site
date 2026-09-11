const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const projectsFile = path.join(publicDir, 'data', 'projects.json');
const requiredFiles = [
  'index.html',
  'app.js',
  'style.css',
  'vniizht.js',
  'vniizht.css',
  'social-motion.js',
  'social-motion.css',
  'split-home-v2.js',
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
  'og-image.webp'
];
const errors = [];
const requiredStaticMedia = [
  ...['210835', '210843', '210902', '210917', '210941', '211037', '211140', '211201'].map((time) => `vniizht-${time}.webp`),
  'vniizht-catalog.pdf',
  ...Array.from({ length: 12 }, (_, index) => `smart-home-watch-${index + 1}.webp`)
];

for (const file of requiredFiles) {
  if (!fs.existsSync(path.join(publicDir, file))) {
    errors.push(`Missing public file: ${file}`);
  }
}

for (const file of requiredStaticMedia) {
  if (!fs.existsSync(path.join(publicDir, 'media', file))) {
    errors.push(`Missing static media: media/${file}`);
  }
}

if (!fs.existsSync(projectsFile)) {
  errors.push('Missing public/data/projects.json. Run npm run optimize:media.');
} else {
  const projects = JSON.parse(fs.readFileSync(projectsFile, 'utf8'));
  const ids = new Set();

  if (!Array.isArray(projects) || projects.length === 0) {
    errors.push('Project data must be a non-empty array.');
  } else {
    projects.forEach((project, index) => {
      for (const key of ['id', 'title', 'category']) {
        if (typeof project[key] !== 'string' || !project[key].trim()) {
          errors.push(`Project ${index + 1} is missing ${key}.`);
        }
      }
      if (ids.has(project.id)) errors.push(`Duplicate project id: ${project.id}`);
      ids.add(project.id);
      if (!Number.isFinite(project.coverWidth) || !Number.isFinite(project.coverHeight)) {
        errors.push(`Project ${project.id} is missing numeric cover dimensions.`);
      }
      const staticPage = path.join(publicDir, 'projects', project.id, 'index.html');
      if (!fs.existsSync(staticPage)) {
        errors.push(`Missing static project page: projects/${project.id}/index.html`);
      } else {
        const pageHtml = fs.readFileSync(staticPage, 'utf8');
        if (!pageHtml.includes('application/ld+json')) errors.push(`Static project page is missing JSON-LD: ${project.id}`);
        if (!pageHtml.includes('<h1>')) errors.push(`Static project page is missing H1: ${project.id}`);
        if (!pageHtml.includes('rel="canonical"')) errors.push(`Static project page is missing canonical URL: ${project.id}`);
      }
    });
  }

  const serialized = JSON.stringify(projects);
  const motion = projects.find((project) => project.id === 'social-motion-collection')?.motion;
  const motionEntries = motion?.entries || [];
  const motionUrls = new Set();
  if (motionEntries.length !== 30) {
    errors.push(`Social motion collection must contain 30 curated works, found ${motionEntries.length}.`);
  }
  for (const [index, entry] of motionEntries.entries()) {
    for (const key of ['title', 'description', 'group', 'label', 'url', 'poster']) {
      if (typeof entry[key] !== 'string' || !entry[key].trim()) {
        errors.push(`Social motion entry ${index + 1} is missing ${key}.`);
      }
    }
    if (!Number.isFinite(entry.width) || !Number.isFinite(entry.height) || !Number.isFinite(entry.duration)) {
      errors.push(`Social motion entry ${index + 1} has invalid media metadata.`);
    }
    if (motionUrls.has(entry.url)) errors.push(`Duplicate social motion video: ${entry.url}`);
    motionUrls.add(entry.url);
  }
  if (motionEntries.some((entry) => entry.height > entry.width)) {
    errors.push('Primary social motion videos must use horizontal versions only.');
  }
  const catalog = projects.find((project) => project.id === 'vniizht-services-catalog')?.catalog;
  const expectedCatalogImages = ['210835', '210843', '210902', '210917', '210924', '210941', '210950', '210957', '211008', '211015', '211023', '211037', '211056', '211103', '211119', '211140', '211149', '211201'];
  const slideIds = new Set(catalog?.slides?.map((slide) => slide.id) || []);
  if (catalog?.slides?.length !== expectedCatalogImages.length || expectedCatalogImages.some((id) => !slideIds.has(id))) {
    errors.push('VNIIZHT catalog must include all 18 source pages and spreads exactly once.');
  }
  if (catalog?.mockups?.length !== 8 || catalog.mockups.some((mockup) => !slideIds.has(mockup.slideId))) {
    errors.push('VNIIZHT catalog needs eight mockups linked to original pages.');
  }
  for (const forbidden of ['/uploads/', '/api/', '/admin']) {
    if (serialized.includes(forbidden)) {
      errors.push(`Production data contains forbidden path: ${forbidden}`);
    }
  }

  const mediaUrls = new Set(serialized.match(/\/media\/[^"'<>\\]+/gu) || []);
  for (const url of mediaUrls) {
    const cleanUrl = decodeURIComponent(url.split(/[?#]/u)[0]);
    const mediaPath = path.join(publicDir, cleanUrl.replace(/^\/+/, ''));
    if (!fs.existsSync(mediaPath)) errors.push(`Missing referenced media: ${url}`);
  }
}

const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(publicDir, 'app.js'), 'utf8');
if (!html.includes('application/ld+json')) errors.push('Homepage is missing JSON-LD structured data.');
if (!html.includes('class="skip-link"')) errors.push('Homepage is missing a keyboard skip link.');
for (const forbidden of ['admin.html', 'config.js', '@supabase/supabase-js', '/uploads/', '/api/']) {
  if (html.includes(forbidden) || app.includes(forbidden)) {
    errors.push(`Public application still references removed feature: ${forbidden}`);
  }
}

if (errors.length) {
  console.error(`Site check failed (${errors.length}):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

console.log('Site check passed: static data, media references and required files are valid.');
