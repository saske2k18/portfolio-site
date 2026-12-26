const path = require('node:path');
const fs = require('node:fs/promises');
const sharp = require('sharp');

const base = '/projects/smart-home-interactive-system/';
const groups = [
  { widths: [540, 780, 1170], names: ['control', 'kettle', 'monitor', 'settings', 'presets', 'scenario'] },
  { widths: [512, 768], names: ['watch-0', 'watch-1', 'watch-2', 'watch-3'] }
];

// Each size is a complete set. The 3D viewer shares the browser's choice of poster.
async function compileScreens(publicDir) {
  const directory = path.join(publicDir, base);
  for (const {widths, names} of groups) {
    for (const width of widths) {
      const out = path.join(directory, 'screens', String(width));
      await fs.mkdir(out, { recursive: true });
      for (const name of names) {
        const file = name + '.webp';
        await sharp(path.join(directory, file))
          .resize({ width, withoutEnlargement: true })
          .webp({quality: 91, alphaQuality: 96, effort: 5, smartSubsample: true})
          .toFile(path.join(out, file));
      }
    }
  }
}

function markup(name, sizes) {
  const { widths } = groups.find(group => group.names.includes(name));
  const link = width => base + 'screens/' + width + '/' + name + '.webp';
  const srcset = widths.map(width => link(width) + ' ' + width + 'w').join(', ');
  return `src="${link(widths.at(-1))}" srcset="${srcset}" sizes="${sizes}"`;
}

module.exports = {compileScreens, markup};
