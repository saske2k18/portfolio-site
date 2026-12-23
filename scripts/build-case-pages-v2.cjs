const {fs,path,dir,origin,projects,urlFor,save}=require('./layout.cjs');
const home=require('./build-home.cjs');
const buildCase=require('./build-story.cjs');
const routes=[];
for(const lang of ['ru','en']){
  home(lang);
  routes.push(urlFor(lang));
  for (const [index,p] of projects.entries()) {
    routes.push(urlFor(lang,p));
    if(p.template==='smart-home'||p.template==='gothic'){
      if(lang==='ru') require('./build-'+p.template+'.cjs')(p,origin);
      continue;
    }
    save(lang,p,buildCase(lang,p,index));
  }
}
fs.writeFileSync(path.join(dir,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(route=>'  <url><loc>'+origin+route+'</loc></url>').join('\n')}
</urlset>
`);
console.log('Generated '+projects.length+' projects in Russian and English.');
