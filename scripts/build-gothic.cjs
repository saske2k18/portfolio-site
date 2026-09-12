const fs=require('fs'),path=require('path'),{createHash}=require('crypto'),esbuild=require('esbuild');
module.exports=function buildGothic(project,origin){
 const root=path.resolve(__dirname,'..'),source=path.join(root,'src/gothic'),dest=path.join(root,'public/projects',project.id);
 fs.mkdirSync(dest,{recursive:true});
 esbuild.buildSync({entryPoints:[path.join(source,'main.js')],outfile:path.join(dest,'bundle.js'),bundle:true,format:'esm',minify:true,target:'es2022'});
 esbuild.buildSync({entryPoints:[path.join(source,'style.css')],outfile:path.join(dest,'style.css'),minify:true});
 let html=fs.readFileSync(path.join(source,'index.html'),'utf8');
 for(const file of ['bundle.js','style.css']){const hash=createHash('sha256').update(fs.readFileSync(path.join(dest,file))).digest('hex').slice(0,12);html=html.replace(new RegExp(file.replace('.','\\.')+'\\?v=[^"\\s]+','g'),file+'?v='+hash);}
 const url=origin+'/projects/'+project.id+'/',description='Интерактивное приложение об архитектуре готики: авторская модель Кёльнского собора, материалы, интерфейс и учебные сценарии Unreal Engine 5. Проект Даниила Щербинина.';
 const schema={'@context':'https://schema.org','@type':'CreativeWork',name:'Архитектура. Готика',url,description,inLanguage:'ru',creator:{'@type':'Person',name:'Даниил Щербинин'},image:origin+(project.ogImage||project.coverImage)};
 html=html.replace('</head>',`<meta name="description" content="${description}"><link rel="canonical" href="${url}"><link rel="icon" href="/favicon.ico"><meta property="og:type" content="website"><meta property="og:title" content="Архитектура. Готика — Даниил Щербинин"><meta property="og:description" content="${description}"><meta property="og:url" content="${url}"><meta property="og:image" content="${schema.image}"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script></head>`);
 fs.writeFileSync(path.join(dest,'index.html'),html);
 console.log('Built approved Gothic case.');
};
