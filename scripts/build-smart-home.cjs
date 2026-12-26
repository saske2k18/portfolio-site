const standalone=require('./case-template.cjs');
const {esc}=require('./layout.cjs');
const {markup}=require('./device-screens.cjs');
const modes='(max-width: 800px) min(72vw, 300px), min(27vw, 470px)';
module.exports = project => standalone(project,{
  'concept.css':'concept.css','boot.js':'boot.js','devices.js':'devices.js','section-scroll.js':'section-scroll.js'
},(p,lang)=>({
  phonePoster:markup('control','(max-width: 800px) min(29svh, 260px), min(35svh, 350px)'),
  watchPoster:markup('watch-0','(max-width: 800px) min(70vw, 410px), min(32vw, 544px)'),
  controlsScreen:markup('control',modes),
  monitorScreen:markup('monitor',modes),
  settingsScreen:markup('settings',modes),
  kettleScreen:markup('kettle','min(89vw, 38svh, 460px)'),
  kettleDetail:markup('kettle','(max-width: 800px) 89vw, min(42vw, 690px)'),
  recognition:require('./recognition.cjs')(lang).smart,
  prototype:esc(p.prototype),...p.demoScreens,
  poster:p.overview.src,video:p.overview.video
}));
