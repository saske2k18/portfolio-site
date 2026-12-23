const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const { createHash } = require('crypto');
const root = path.resolve(__dirname, '..');

async function main() {
  await esbuild.build({
    absWorkingDir: root, entryPoints: ['public/app.js','public/story.js'], outdir: 'public/assets',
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
  console.log('Built split client and critical styles.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
