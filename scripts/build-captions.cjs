const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),rows=require('../database/gothic-captions.json');
const timestamp=value=>{const ms=Math.round(value*1000);return `${String(Math.floor(ms/3600000)).padStart(2,'0')}:${String(Math.floor(ms/60000)%60).padStart(2,'0')}:${String(Math.floor(ms/1000)%60).padStart(2,'0')}.${String(ms%1000).padStart(3,'0')}`;};
const dir=path.join(root,'public/captions');fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'gothic-ru.vtt'),'WEBVTT\n\n'+rows.map((row,i)=>`${i+1}\n${timestamp(row.start)} --> ${timestamp(row.end)}\n${row.text}\n`).join('\n'));
fs.writeFileSync(path.join(dir,'gothic-ru.txt'),'Готика — текстовое сопровождение видеодемонстрации\n\n'+rows.map(row=>row.text).join('\n'));
