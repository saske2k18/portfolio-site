const build=require('./case-template.cjs');

module.exports=project=>build(project,{'bundle.js':'main.js','style.css':'style.css'},(p,lang)=>({
  slides:p.presentation,
  film:p.editorial.demoOriginal,
  webFilm:p.editorial.demo,
  tracks:['ru','en'].map(code=>{
    const ru=code==='ru';
    const label=ru?'Русские субтитры':'English subtitles';
    return `<track kind="${ru?'captions':'subtitles'}" src="/captions/gothic-${code}.vtt" srclang="${code}" label="${label}"${lang==='en' && !ru?' default':''}>`;
  }).join('\n')
}));
