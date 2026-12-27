const themes = {
  'smart-home-interactive-system':['#182920','#f0efdc','#d5dba1'],
  'gothic-architecture-interactive-app':['#232320','#eee9df','#d8b780'],
  'vniizht-services-catalog':['#f5f4f0','#142d40','#006887'],
  'hrenovium':['#181220','#f9e9ee','#ffc3a5'],
  'stone':['#e6ebdf','#182d26','#325747'],
  'vniizht-website':['#f5f0e9','#191820','#a22229'],
  'otr-rebrand':['#e9e6f4','#211744','#62398e'],

};
const paper = ['#f2f0e9','#24251f','#a34732'];
const format = n => String(n).padStart(2,'0');
export function renderSplitHome() {
  const section = document.querySelector('.split-showcase');
  const archive = document.querySelector('#archive');
  const slides = [...section.querySelectorAll('[data-slide]')];
  const tiles = [...archive.querySelectorAll('.work-tile')];
  const copy = [...section.querySelectorAll('[data-copy]')];
  const steps = [...section.querySelectorAll('[data-step]')];
  const filters = [...document.querySelectorAll('[data-project-filter]')];
  let visible, active=-1, palette, frame;
  function select(index) {
    if (active===index) return;
    active=index;
    slides.forEach((s,i)=>{
      const on=i===index;
      s.classList.toggle('is-current',on);
      copy[i].inert=!on;
      copy[i].setAttribute('aria-hidden',String(!on));
      copy[i].classList.toggle('is-active',on);
      if(on) steps[i].setAttribute('aria-current','true');
      else steps[i].removeAttribute('aria-current');
    });
    section.querySelector('.split-count').textContent=format(visible.indexOf(slides[index])+1)+' / '+format(visible.length);
  }
  function measure() {
    frame=0;
    if(document.body.classList.contains('modal-open'))return;
    const rect=section.getBoundingClientRect();
    let delta=Infinity, current;
    for(const slide of visible){
      const bounds=slide.getBoundingClientRect();
      const d=Math.abs(bounds.top+bounds.height/2-innerHeight*.53);
      if(d<delta){delta=d;current=slide;}
    }
    if(current) select(+current.dataset.slide);
    const id=current?.id.slice(5);
    const theme=current && rect.top < innerHeight*.33 && rect.bottom>innerHeight*.44 ? themes[id]||paper : paper;
    if(palette===theme)return;
    palette=theme;
    ['--home-paper','--home-ink','--home-accent'].forEach((key,i)=>document.body.style.setProperty(key,theme[i]));
  }
  const update=()=>{if(!frame) frame=requestAnimationFrame(measure)};
  function apply(scroll=false) {
    const params=new URLSearchParams(location.search);
    const query=params.get('category');
    const chosen=filters.some(b=>b.dataset.projectFilter===query)?query:'all';
    filters.forEach(b=>{
      const on=b.dataset.projectFilter===chosen;
      b.classList.toggle('active',on);
      b.setAttribute('aria-pressed',String(on));
    });
    let count=0;
    for(const item of [...slides,...tiles]){
      item.hidden=chosen!=='all'&&!item.dataset.groups.split(' ').includes(chosen);
      if(!item.hidden)count++;
      if(item.hasAttribute('data-spread')){
        const wide=item.dataset.spread.split(' ').includes(chosen);
        item.toggleAttribute('data-wide',wide);
        const source=item.querySelector('picture source');
        const media=wide?'(min-width:651px)':'not all';
        if(source&&source.media!==media)source.media=media;
      }
    }
    active=-1;
    visible=slides.filter(s=>!s.hidden);
    steps.forEach((b,i)=>{
      b.hidden=slides[i].hidden;
      if(!b.hidden)b.querySelector('span').textContent=format(visible.indexOf(slides[i])+1);
    });
    section.hidden=!visible.length;
    archive.hidden=count===visible.length;
    archive.querySelector('[data-archive-count]').textContent=format(count-visible.length);
    document.querySelector('#project-filter-status').textContent=(document.documentElement.lang==='en'?'Projects shown: ':'Показано работ: ')+count;
    const langLink=document.querySelector('[data-lang]');
    langLink.search=chosen==='all'?'':'?category='+chosen;
    if(scroll) {
      const first=section.hidden?archive:section;
      first.focus({preventScroll:true});
      first.scrollIntoView({behavior:'instant'});
    }
    measure();
  }
  for(const button of filters)button.addEventListener('click',()=>{
    const url=new URL(location.href);
    const filter=button.dataset.projectFilter;
    if(filter==='all')url.searchParams.delete('category');
    else url.searchParams.set('category',filter);
    url.hash='';
    if(url.href!==location.href) history.pushState(null,'',url);
    apply(true);
  });
  steps.forEach((b,i)=>b.addEventListener('click',()=>slides[i].scrollIntoView({block:'center'})));
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  window.addEventListener('pageshow',update);
  window.addEventListener('popstate',()=>apply());
  apply();
  return update;
}
