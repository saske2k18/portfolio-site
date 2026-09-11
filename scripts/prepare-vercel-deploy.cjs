const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const staging = path.resolve(root, '.deploy-staging');
const expectedPrefix = `${root}${path.sep}`;

if (!staging.startsWith(expectedPrefix) || path.basename(staging) !== '.deploy-staging') {
  throw new Error(`Refusing to prepare unexpected staging path: ${staging}`);
}

const projects = JSON.parse(fs.readFileSync(path.join(root, 'public', 'data', 'projects.json'), 'utf8'));
const requiredStaticMedia = [
  ...['210835', '210843', '210902', '210917', '210941', '211037', '211140', '211201'].map((time) => `vniizht-${time}.webp`),
  'vniizht-catalog.pdf',
  ...Array.from({ length: 12 }, (_, index) => `smart-home-watch-${index + 1}.webp`)
];
const mediaNames = new Set(
  [
    ...(JSON.stringify(projects).match(/\/media\/[^"'<>\\]+/gu) || [])
      .map((url) => decodeURIComponent(url.split(/[?#]/u)[0]).replace(/^\/media\//u, '')),
    ...requiredStaticMedia
  ]
);

fs.rmSync(staging, { recursive: true, force: true });
fs.mkdirSync(staging, { recursive: true });

function copy(relativePath, filter) {
  const source = path.join(root, relativePath);
  const destination = path.join(staging, relativePath);
  fs.cpSync(source, destination, { recursive: true, filter });
}

for (const file of ['package.json', 'package-lock.json', 'server.js', 'vercel.json']) copy(file);
for (const directory of ['database', 'scripts', 'src']) copy(directory);
copy('public', (source) => {
  const relative = path.relative(path.join(root, 'public'), source);
  if (!relative.startsWith(`media${path.sep}`)) return true;
  if (relative === 'media') return true;
  return mediaNames.has(path.basename(source));
});

const projectLink = path.join(root, '.vercel', 'project.json');
if (!fs.existsSync(projectLink)) throw new Error('Vercel project link is missing. Run vercel link first.');
fs.mkdirSync(path.join(staging, '.vercel'), { recursive: true });
fs.copyFileSync(projectLink, path.join(staging, '.vercel', 'project.json'));

const files = fs.readdirSync(staging, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
const bytes = files.reduce((sum, entry) => sum + fs.statSync(path.join(entry.parentPath, entry.name)).size, 0);
console.log(`Prepared ${files.length} files (${(bytes / 1024 / 1024).toFixed(1)} MB) in ${staging}`);
