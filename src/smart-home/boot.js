import {setDefaultCaptions} from '../default-captions.js';
setDefaultCaptions(document);

// Browsers without WebGL keep the screen artwork without downloading Three.js.
const options={alpha:true,antialias:true,powerPreference:'high-performance'};
const viewer=document.querySelector('script[data-device-viewer]').dataset.deviceViewer;
async function setup(host){
 const canvas=document.createElement('canvas');
 const context=window.WebGL2RenderingContext&&canvas.getContext('webgl2',options);
 if(context){
   const {mount}=await import(viewer);
   return mount(host.dataset.device,host,canvas,context);
 }
 showScreen(host);
}
function showScreen(host){
 host.classList.remove('ready');
 host.classList.add('fallback');
 host.closest('section,header').querySelector('#motion,#watch-motion').hidden=true;
}
const nearViewport=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(!entry.isIntersecting)continue;
  const host=entry.target;
  nearViewport.unobserve(host);
  setup(host).catch(()=>showScreen(host));
 }
},{rootMargin:'700px'});
document.querySelectorAll('.device-canvas').forEach(host=>nearViewport.observe(host));
