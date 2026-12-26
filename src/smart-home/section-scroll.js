// Compare captured runs of the same graph without sending commands or embedding the demo.
const choices = [...document.querySelectorAll('.test-choices button')];
function show(button) {
  for (const choice of choices) {
    const active = button === choice;
    choice.setAttribute('aria-pressed', String(active));
    document.getElementById(choice.getAttribute('aria-controls')).hidden = !active;
  }
}
choices.forEach((button,index)=>{
  button.addEventListener('click',()=>show(button));
  button.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    const next=choices[(index+(event.key==='ArrowRight'?1:-1)+choices.length)%choices.length];
    next.focus();
    show(next);
  });
});
show(choices[0]);


// The three mode previews form one horizontal scroll region on smaller screens.
const strip=document.querySelector('.phone-line');
const narrow=matchMedia('(max-width:800px)');
function syncStrip(){
  if(narrow.matches)strip.tabIndex=0;
  else strip.removeAttribute('tabindex');
}
syncStrip();
narrow.addEventListener('change',syncStrip);
strip.addEventListener('keydown',event=>{
  if(!narrow.matches || event.altKey || event.ctrlKey || event.metaKey ||
    !['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
  event.preventDefault();
  const max=strip.scrollWidth-strip.clientWidth;
  const left=strip.getBoundingClientRect().left;
  const items=[...strip.children];
  const positions=items.map((figure,i)=>{
    if(i===0)return 0;
    if(i===items.length-1)return max;
    const rect=figure.getBoundingClientRect();
    return Math.max(0,Math.min(max,strip.scrollLeft+rect.left-left+(rect.width-strip.clientWidth)/2));
  });
  const targets={
    Home:0,End:max,
    ArrowRight:positions.find(x=>x>strip.scrollLeft+1)??max,
    ArrowLeft:positions.findLast(x=>x<strip.scrollLeft-1)??0
  };
  strip.scrollTo({left:targets[event.key],behavior:'instant'});
});
