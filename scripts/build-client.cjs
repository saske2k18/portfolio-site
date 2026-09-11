const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const { createHash } = require('crypto');
const root = path.resolve(__dirname, '..');

async function main() {
  await esbuild.build({
    absWorkingDir: root, entryPoints: ['public/app.js'], outdir: 'public/assets',
    bundle: true, splitting: true, format: 'esm', minify: true, target: 'es2022',
    entryNames: '[name]', chunkNames: '[name]-[hash]', metafile: true,
  }).then(result => {
    fs.mkdirSync(path.join(root, 'artifacts'), { recursive: true });
    fs.writeFileSync(path.join(root, 'artifacts/client-build.json'), JSON.stringify(result.metafile, null, 2));
  });
  for (const name of ['home', 'case-route']) {
    await esbuild.build({ absWorkingDir: root, entryPoints: [`public/${name}.css`],
      outfile: `public/assets/${name}.css`, bundle: true, minify: true });
  }
  // Fixed entry filenames need a content version so returning visitors receive
  // the matching client instead of a cached entry from the previous release.
  const indexPath = path.join(root, 'public/index.html');
  let index = fs.readFileSync(indexPath, 'utf8');
  for (const asset of ['app.js', 'home.css']) {
    const hash = createHash('sha256').update(fs.readFileSync(path.join(root, 'public/assets', asset))).digest('hex').slice(0, 12);
    const escaped = asset.replace('.', '\\.');
    index = index.replace(new RegExp(`/assets/${escaped}(?:\\?v=[a-f0-9]+)?`, 'g'), `/assets/${asset}?v=${hash}`);
  }
  fs.writeFileSync(indexPath, index);
  console.log('Built split client and critical styles.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
