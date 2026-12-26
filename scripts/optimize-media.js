const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const rootDir = path.resolve(__dirname, '..');
const sourceFile = path.join(rootDir, 'database', 'projects.json');
const outputDataDir = path.join(rootDir, 'public', 'data');
const outputMediaDir = path.join(rootDir, 'public', 'media');
const outputFile = path.join(outputDataDir, 'projects.json');
const mediaPattern = /\/uploads\/[^"'<>]+/gu;
const staticAssets = [
  ...['210835', '210843', '210902', '210917', '210941', '211037', '211140', '211201'].map((time) => ({
    source: `/uploads/каталог услуг ВНИИЖТ/фото сраниц и разворотов/Снимок экрана 2026-07-27 ${time}.png`,
    output: `vniizht-${time}.webp`
  })),
  {
    source: '/uploads/каталог услуг ВНИИЖТ/каталог_РУС.pdf',
    output: 'vniizht-catalog.pdf'
  },
  ...Array.from({ length: 12 }, (_, index) => ({
    source: `/uploads/умный дом с нодовым редактором сценариев/мокапы/часы (${index + 1}).png`,
    output: `smart-home-watch-${index + 1}.webp`
  }))
];
const preferredOutputBySource = new Map(staticAssets.map((asset) => [asset.source, asset.output]));

function safeSlug(value) {
  const normalized = value
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9а-яА-ЯёЁ]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return normalized.slice(0, 54) || 'asset';
}

function resolveSource(url) {
  const cleanUrl = decodeURIComponent(url.split(/[?#]/u)[0]);
  const relativePath = cleanUrl.replace(/^\/+/, '');
  const resolvedPath = path.resolve(rootDir, relativePath);
  const uploadsDir = path.resolve(rootDir, 'uploads');

  if (!resolvedPath.startsWith(`${uploadsDir}${path.sep}`)) {
    throw new Error(`Unsafe media path: ${url}`);
  }

  return resolvedPath;
}

function collectUrls(value, urls = new Set()) {
  if (typeof value === 'string') {
    for (const match of value.matchAll(mediaPattern)) {
      urls.add(match[0]);
    }
  } else if (Array.isArray(value)) {
    value.forEach((entry) => collectUrls(entry, urls));
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((entry) => collectUrls(entry, urls));
  }

  return urls;
}

function replaceUrls(value, replacements) {
  if (typeof value === 'string') {
    return value.replace(mediaPattern, (url) => replacements.get(url) || url);
  }
  if (Array.isArray(value)) {
    return value.map((entry) => replaceUrls(entry, replacements));
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, replaceUrls(entry, replacements)])
    );
  }
  return value;
}

async function convertAsset(sourcePath, originalUrl, preferredName = null) {
  const sourceBuffer = fs.readFileSync(sourcePath);
  const hash = crypto.createHash('sha256').update(sourceBuffer).digest('hex').slice(0, 12);
  const sourceName = path.basename(sourcePath, path.extname(sourcePath));

  try {
    const metadata = await sharp(sourceBuffer, { animated: true, limitInputPixels: false }).metadata();
    const outputName = preferredName || `${hash}-${safeSlug(sourceName)}.webp`;
    const outputPath = path.join(outputMediaDir, outputName);

    if (!fs.existsSync(outputPath) || preferredName) {
      const pipeline = sharp(sourceBuffer, { animated: true, limitInputPixels: false })
        .rotate()
        .resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true });

      if (metadata.hasAlpha) {
        pipeline.webp({ quality: 86, alphaQuality: 92, effort: 5 });
      } else {
        pipeline.webp({ quality: 84, effort: 5, smartSubsample: true });
      }

      await pipeline.toFile(outputPath);
    }

    return `/media/${outputName}`;
  } catch (error) {
    const extension = path.extname(sourcePath).toLowerCase();
    if (!['.mp4', '.webm', '.pdf'].includes(extension)) throw error;
    const outputName = preferredName || `${hash}-${safeSlug(sourceName)}${extension}`;
    const outputPath = path.join(outputMediaDir, outputName);

    if (!fs.existsSync(outputPath) || preferredName) {
      fs.copyFileSync(sourcePath, outputPath);
    }

    return `/media/${outputName}`;
  }
}

async function main() {
  const projects = JSON.parse(fs.readFileSync(sourceFile, 'utf8'));
  const urls = [...collectUrls(projects)].sort();
  const replacements = new Map();

  fs.mkdirSync(outputDataDir, { recursive: true });
  fs.mkdirSync(outputMediaDir, { recursive: true });

  for (const [index, url] of urls.entries()) {
    const sourcePath = resolveSource(url);
    if (!fs.existsSync(sourcePath)) {
      throw new Error(`Referenced file does not exist: ${url}`);
    }
    replacements.set(url, await convertAsset(sourcePath, url, preferredOutputBySource.get(url) || null));
    process.stdout.write(`\rOptimized ${index + 1}/${urls.length}`);
  }

  const publicProjects = replaceUrls(projects, replacements);
  for (const project of publicProjects) {
    if (project.presentation) project.presentationBytes = fs.statSync(path.join(rootDir, 'public', project.presentation)).size;
    if (project.catalog?.pdf) project.catalog.pdfBytes = fs.statSync(path.join(rootDir, 'public', project.catalog.pdf)).size;
    const coverPath = path.join(rootDir, 'public', project.coverImage);
    const metadata = await sharp(coverPath).metadata();
    project.coverWidth = metadata.width;
    project.coverHeight = metadata.height;
    project.coverVariants = [];
    const ogName = `${path.basename(project.coverImage, '.webp')}-og.webp`;
    await sharp(coverPath).resize(1200, 630, { fit: 'contain', background: '#f2f0e9' }).webp({ quality: 84 }).toFile(path.join(outputMediaDir, ogName));
    project.ogImage = `/media/${ogName}`;
    for (const width of [480, 960, 1600].filter(width => width <= metadata.width)) {
      const name = `${path.basename(project.coverImage, '.webp')}-w${width}.webp`;
      const destination = path.join(outputMediaDir, name);
      if (!fs.existsSync(destination)) await sharp(coverPath).resize({ width }).webp({ quality: 76, effort: 5 }).toFile(destination);
      project.coverVariants.push({ url: `/media/${name}`, width, height: Math.round(metadata.height * width / metadata.width) });
    }
    project.imageMetadata = {};
    const imageUrls = new Set(JSON.stringify(project).match(/\/media\/[^"'<>\\]+\.webp/gu) || []);
    // Serve reduced images on mobile, retaining the full artwork for zoom.
    const galleryUrls = new Set((project.blocks || []).flatMap(block =>
      [...(block.assets || []), ...(block.cues || []), ...(block.clean || [])]
        .map(asset => asset.src).concat(block.urls || [])));
    for (const mockup of project.catalog?.mockups || []) galleryUrls.add(mockup.src);
    for (const slide of project.catalog?.slides || []) galleryUrls.add(slide.src);
    for (const entry of project.motion?.entries || []) galleryUrls.add(entry.poster);
    const plateUrls = new Set((project.plates || []).map(plate => plate.src));
    for (const url of plateUrls) galleryUrls.add(url);
    for (const url of imageUrls) {
      const imagePath = path.join(rootDir, 'public', url);
      const info = await sharp(imagePath).metadata();
      const entry = { width: info.width, height: info.height };
      if (url === project.coverImage) {
        entry.variants = project.coverVariants;
      } else if (galleryUrls.has(url)) {
        entry.variants = [];
        const widths = plateUrls.has(url) ? [320, 480, 720, 960, 1280, 1600] : [480, 960, 1600];
        for (const width of widths.filter(width => width * 1.12 < info.width)) {
          const name = `${path.basename(url, '.webp')}-w${width}.webp`;
          const destination = path.join(outputMediaDir, name);
          if (!fs.existsSync(destination)) await sharp(imagePath).resize({ width }).webp({ quality: 78 }).toFile(destination);
          entry.variants.push({ url: `/media/${name}`, width });
        }
      }
      project.imageMetadata[url] = entry;
    }
  }
  fs.writeFileSync(outputFile, `${JSON.stringify(publicProjects, null, 2)}\n`);

  for (const asset of staticAssets) {
    const sourcePath = resolveSource(asset.source);
    if (!fs.existsSync(sourcePath)) {
      throw new Error(`Required static asset does not exist: ${asset.source}`);
    }
    await convertAsset(sourcePath, asset.source, asset.output);
  }

  process.stdout.write(`\nCreated ${path.relative(rootDir, outputFile)} with ${urls.length} media references and ${staticAssets.length} static assets.\n`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
