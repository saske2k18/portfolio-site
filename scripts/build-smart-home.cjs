const standalone=require('./case-template.cjs');
const {esc}=require('./layout.cjs');
module.exports = project => standalone(project,{
  'concept.css':'concept.css','devices.js':'devices.js','section-scroll.js':'section-scroll.js'
},(p,lang)=>({
  recognition:require('./recognition.cjs')(lang).smart,
  prototype:esc(p.prototype),...p.demoScreens,
  poster:p.overview.src,video:p.overview.video
}));
