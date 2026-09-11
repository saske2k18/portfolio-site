// Settle only after the visitor finishes scrolling; new input always takes over.
const desktop = matchMedia('(min-width: 1000px)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sections = [...document.querySelectorAll('.hero,#modes,#device,#scenario,#watch')];
let timer, animation = 0, dragging = false;
function cancel() { cancelAnimationFrame(animation); animation = 0; clearTimeout(timer); }
function settle() {
  if (!desktop.matches || reduced.matches || dragging) return;
  const tops = sections.map(el => el.getBoundingClientRect().top + scrollY);
  const current = scrollY;
  // The introductory area above the first scene remains free to scroll.
  if (current < tops[0] - 1) return;
  const target = tops.reduce((a, b) => Math.abs(b-current)<Math.abs(a-current)?b:a);
  const distance = target-current;
  if (Math.abs(distance)<1 || Math.abs(distance)>innerHeight*.5) return;
  const started = performance.now();
  const duration = 720;
  function frame(now) {
    const t = Math.min(1, (now-started)/duration);
    const smooth = t*t*t*(t*(t*6-15)+10);
    window.scrollTo({top:current+distance*smooth,behavior:'instant'});
    if(t<1) animation=requestAnimationFrame(frame);
    else { animation=0; clearTimeout(timer); }
  }
  animation=requestAnimationFrame(frame);
}
function schedule() { clearTimeout(timer); timer=setTimeout(settle,230); }
addEventListener('scroll',()=>{if(!animation) schedule();},{passive:true});
addEventListener('wheel',()=>{cancel();schedule();},{passive:true});
addEventListener('touchstart',cancel,{passive:true});
addEventListener('pointerdown',()=>{dragging=true;cancel();},{passive:true});
addEventListener('pointerup',()=>{dragging=false;schedule();},{passive:true});
addEventListener('keydown',event=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key)){cancel();schedule();}});
addEventListener('resize',cancel);
