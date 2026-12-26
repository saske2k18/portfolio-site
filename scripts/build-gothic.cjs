const build=require('./case-template.cjs');

const {img}=require('./layout.cjs');

function renderPlates(p,lang) {
  const values={};
  for(const plate of p.plates){
    const alt=lang==='en'?plate.altEn:plate.alt;
    if(plate.id==='city'){
      values.city=img(p,plate.src,alt,'(max-width:900px) 90vw, 50vw',true);
      continue;
    }
    const size=({window:216,buttress:306,pinnacle:144})[plate.id];
    const figure=img(p,plate.src,alt,`(max-width:900px) min(86vw, ${size}px), 29vw`);
    values[plate.id]=figure.replace('<img ','<img fetchpriority="low" ');
    values[plate.id+'Plate']=figure.replace('<img ','<img class="mobile-detail" ');
  }
  return values;
}

module.exports=project=>build(project,{'bundle.js':'main.js','viewer.js':'cathedral-viewer.js','style.css':'style.css'},(p,lang)=>({
  ...renderPlates(p,lang),
  slides:p.presentation,
  film:p.editorial.demoOriginal,
  webFilm:p.editorial.demo,
  tracks:['ru','en'].map(code=>{
    const ru=code==='ru';
    const label=ru?'Русские субтитры':'English subtitles';
    return `<track kind="${ru?'captions':'subtitles'}" src="/captions/gothic-${code}.vtt" srclang="${code}" label="${label}"${lang==='en' && !ru?' default':''}>`;
  }).join('\n')
}));
