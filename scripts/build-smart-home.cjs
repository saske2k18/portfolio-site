const fs=require('fs'),path=require('path'),{createHash}=require('crypto'),esbuild=require('esbuild');
module.exports=function buildSmartHome(project,origin){
 const root=path.resolve(__dirname,'..'),source=path.join(root,'src/smart-home'),dest=path.join(root,'public/projects',project.id);
 fs.mkdirSync(dest,{recursive:true});
 esbuild.buildSync({entryPoints:[path.join(source,'devices.js')],bundle:true,format:'esm',minify:true,target:'es2022',outfile:path.join(dest,'devices.js')});
 esbuild.buildSync({entryPoints:[path.join(source,'concept.css')],minify:true,outfile:path.join(dest,'concept.css')});
 fs.copyFileSync(path.join(source,'section-scroll.js'),path.join(dest,'section-scroll.js'));
 let html=fs.readFileSync(path.join(source,'index.html'),'utf8');
 for(const file of ['concept.css','devices.js','section-scroll.js']){
  const hash=createHash('sha256').update(fs.readFileSync(path.join(dest,file))).digest('hex').slice(0,12);
  html=html.replace(new RegExp(file.replace('.','\\.')+'\\?v=[^"\\s]+','g'),file+'?v='+hash);
 }
 const url=origin+'/projects/'+project.id+'/',description='Дизайн приложения умного дома: управление устройствами, сценарии автоматизации и интерфейс часов. Проект Даниила Щербинина.';
 const schema={'@context':'https://schema.org','@type':'CreativeWork',name:'Умный дом',url,description,inLanguage:'ru',creator:{'@type':'Person',name:'Даниил Щербинин'},image:origin+(project.ogImage||project.coverImage)};
 html=html.replace('</head>',`<meta name="description" content="${description}"><link rel="canonical" href="${url}"><link rel="icon" href="/favicon.ico"><meta property="og:type" content="website"><meta property="og:title" content="Умный дом — Даниил Щербинин"><meta property="og:description" content="${description}"><meta property="og:url" content="${url}"><meta property="og:image" content="${schema.image}"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script><noscript><style>.device-fallback{opacity:1}.loading,#motion,#watch-motion{display:none}</style></noscript></head>`);
 fs.writeFileSync(path.join(dest,'index.html'),html);
 console.log('Built approved Smart Home case.');
};
