const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const layouts = require('./case-layouts.cjs');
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
      outfile: `public/assets/${name}.css`, bundle: true, external: ['/fonts/*'], minify: true });
  }
  // Set common type and spacing first, then apply the project's art direction. Each standalone page and dialog only needs
  // its own art direction and the common layout and controls.
  const css = new Set(Object.values(layouts).map(layout => layout.css));
  const folder = path.join(root, 'public');
  await Promise.all([...css].map(name => esbuild.build({
    stdin: {
      contents: `@import "./case-route.css"; @import "./${name}.css";`,
      resolveDir: folder, loader: 'css'
    },
    outfile: path.join(folder, 'assets', 'case-' + name + '.css'),
    bundle: true, external: ['/fonts/*'], minify: true,
  })));
  console.log('Built split client and critical styles.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
