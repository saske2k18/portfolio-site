const fs=require('node:fs');
const path=require('node:path');
const timestamp=value=>new Date(Math.round(value*1000)).toISOString().slice(11,23);
const dir=path.join(__dirname,'../public/captions');
fs.mkdirSync(dir,{recursive:true});
for(const file of fs.readdirSync(path.join(__dirname,'../database')).filter(name=>name.endsWith('-captions.json'))){
  const name=file.replace('-captions.json','');
  const rows=require('../database/'+file);
  for(const lang of ['ru','en']){
    if(lang==='en' && !rows[0].en)continue;
    const message=entry=>lang==='en'?entry.en:entry.text;
    const cues=rows.map((entry,i)=>{
      if(!message(entry) || entry.start >= entry.end || entry.start < (rows[i-1]?.end || 0)){
        throw Error('Invalid cue '+i+' for '+name+' '+lang);
      }
      return `${i+1}\n${timestamp(entry.start)} --> ${timestamp(entry.end)}\n${message(entry)}\n`;
    });
    const output=path.join(dir,name+'-'+lang);
    fs.writeFileSync(output+'.vtt','WEBVTT\n\n'+cues.join('\n'));
    fs.writeFileSync(output+'.txt',rows.map(message).join('\n')+'\n');
  }
}
