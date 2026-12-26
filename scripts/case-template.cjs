const {fs,path,dir,projects,esc,versioned,urlFor,local,author,meta,save} = require('./layout.cjs');
const esbuild = require('esbuild');

// Both language routes share the models, textures and bundles under the original project URL.
module.exports = function standalone(project, files, extra) {
  const base = urlFor('ru',project);
  const source = path.resolve(__dirname,'../src',project.template);
  const out = path.join(dir,base);
  fs.mkdirSync(out,{recursive:true});
  const bundles = {};
  for (const [file,entry] of Object.entries(files)) {
    esbuild.buildSync({ entryPoints:[path.join(source,entry)], outfile:path.join(out,file),
      bundle:true, external:['*.ttf','*.woff2'], format:'esm', minify:true, target:'es2022' });
    bundles[file]=versioned(base+file);
  }
  const template = fs.readFileSync(path.join(source,'index.html'),'utf8');
  const next = projects[(projects.indexOf(project)+1)%projects.length];
  for (const lang of ['ru','en']) {
    const other=lang==='en'?'ru':'en';
    const e=local(project.editorial,lang);
    const values={ lang,other,base,meta:meta(lang,project),...bundles,
      switchLang:urlFor(other,project),author:author(lang),
      back:urlFor(lang)+'#work-'+project.id,home:urlFor(lang),
      next:urlFor(lang,next),nextTitle:esc(local(next.editorial,lang).title),
      title:esc(e.title),role:esc(e.role),task:esc(e.task),result:esc(e.result),
      ...extra(project,lang) };
    const html=template.replace(/\{\{(.+?)\}\}/g,(_,key)=>{
      if(key.includes('|')) {
        const parts=key.split('|');
        if(parts.length!==2||parts.some(part=>!part.trim()))throw new Error('Bad translation '+key);
        return esc(parts[lang==='en'?1:0]);
      }
      if(!Object.hasOwn(values,key)||!values[key])throw new Error('Missing '+key+' in '+source);
      return values[key];
    });
    save(lang,project,html);
  }
  console.log('Built RU + EN for '+project.id);
};
