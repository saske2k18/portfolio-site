// Called inside a real browser. Group the work by what a reader compares at once.
// Long collections, e.g. a cabinet of gifts, are made up of individual spreads.
async function settle() {
  await document.fonts.ready;
  await Promise.all([...document.images].filter(el=>el.currentSrc || el.getAttribute('src')).map(img=>{
    img.loading='eager';
    return img.decode().catch(()=>{});
  }));
  await Promise.all([...document.querySelectorAll('video[poster]')].map(v=>{
    v.loading='eager';
    const poster=new Image();
    poster.src=v.poster;
    return poster.decode().catch(()=>{});
  }));
}

async function measure(options={}) {
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  await document.fonts.ready;
  const root=document.querySelector('.case-root') || document;
  const article=root.querySelector('.folio-content > article') || root.querySelector('main');
  const bar=root.querySelector('.folio-bar,.site-header');
  const reserve=bar?.getBoundingClientRect().height||0;
  const height=innerHeight-reserve;
  const units=[],issues=[];
  const targets=options.anchors?new Set([...article.querySelectorAll('a[href^="#"]')].map(a=>document.getElementById(a.hash.slice(1))).filter(Boolean)):new Set();
  const scroller=article.closest('#project-modal[open]') || document.documentElement;
  const checkLinks=[];
  const name=el=>el.id || el.classList[0] || el.localName;
  const group=(...nodes)=>{
    const bounds=[];
    function add(el){
      const style=getComputedStyle(el);
      if(style.display==='contents')return [...el.children].forEach(add);
      const rect=el.getBoundingClientRect();
      if(!rect.height)return;
      // The whitespace outside an image or paragraph can cross the edge of the
      // window. Keep the whole control, not just its text, for interactive items.
      const content=el.matches('div,header,section,article,footer,figure,nav,aside,main');
      bounds.push([
        rect.top+(content?parseFloat(style.paddingTop):0),
        rect.bottom-(content?parseFloat(style.paddingBottom):0)
      ]);
    }
    nodes.forEach(add);
    const key=nodes.map(name).join(' + ');
    if(!bounds.length){issues.push([key,'missing']);return;}
    const top=Math.min(...bounds.map(r=>r[0]));
    const bottom=Math.max(...bounds.map(r=>r[1]));
    const needed=bottom-top;
    for(const target of targets){
      if(!nodes.some(el=>target.contains(el)))continue;
      targets.delete(target);
      const r=target.getBoundingClientRect();
      const pageOffset=parseFloat(getComputedStyle(scroller).scrollPaddingTop)||0;
      if(options.follow)checkLinks.push([target,top-r.top,bottom-r.top]);
      const offset=parseFloat(getComputedStyle(target).scrollMarginTop)+pageOffset;
      const cutoff=Math.ceil(bottom-r.top+offset-innerHeight);
      if(cutoff>1)issues.push([target.id,'anchor cuts bottom',cutoff]);
      if(top-r.top+offset+1<reserve)issues.push([target.id,'anchor cuts top',Math.ceil(reserve-(top-r.top+offset))]);
    }
    units.push([key,Math.ceil(needed),Math.round(height)]);
    if(needed>height+1)issues.push([key,'too tall',Math.ceil(needed-height)]);
  };
  const each=nodes=>[...nodes].forEach(node=>group(node));
  const all=(selector,scope=article)=>[...scope.querySelectorAll(selector)];
  const first=(...nodes)=>{
    group(...nodes);
    for(const node of nodes){
      const cut=node.getBoundingClientRect().bottom-parseFloat(getComputedStyle(node).paddingBottom)-innerHeight;
      if(cut>1)issues.push([name(node),'below opening viewport',Math.ceil(cut)]);
    }
  };
  if(document.querySelector('.journal-intro') && root===document){
    const selected=all('.split-project');
    first(document.querySelector('.journal-intro'));
    first(document.querySelector('.split-copy-item.is-active'),
      document.querySelector('.split-index'),selected[0]);
    each(selected.slice(1));
    const grid=all('.work-tile');
    group(document.querySelector('.archive-heading'),...grid.slice(0,2));
    each(grid.slice(2));
    group(document.querySelector('.journal-footer'));
  }else if(article.querySelector('.journey')){
    // The pinned scenes have a long scroll path. Each reveal gets a single screen.
    const scene=article.querySelector('.scene');
    const intro=article.querySelector('.intro'),cathedral=article.querySelector('.cathedral');
    if(getComputedStyle(scene).position==='sticky'){
      group(scene);
      const active=scene.querySelector('.story-panel.active');
      if(active)group(active,cathedral);
    }else{
      first(intro,cathedral);
      each(all('.assembly,.detail-panel'));
    }
    each(all('.chapter:not(.application),.film'));
    const app=article.querySelector('.application');
    if(getComputedStyle(app).position==='sticky')group(app);
    else{
      const slides=all('.app-slide',app);
      group(app.querySelector('.section-top'),app.querySelector('.section-title'),slides[0]);
      each(slides.slice(1));
    }
    for(const panel of all('.chapter:not(.application),.film,.ui-cell,.model-specs>div')){
      if(panel.scrollHeight-panel.clientHeight>2)issues.push([name(panel),'overflow',panel.scrollHeight-panel.clientHeight]);
    }
    group(document.querySelector('footer'));
  }else if(article.querySelector('.hero-about')){
    first(article.querySelector('.hero'));
    each(all(':scope > :not(.hero)'));
    group(document.querySelector('footer'));
  }else{
    const rows=[...article.children].filter(e=>!e.matches('dialog,script,style,[hidden]'));
    // A frontispiece sometimes has a separate title, navigation or lead film.
    const pair='.expo-front,.rail-heading,.district-title';
    if(rows[0].matches('.folio-opening'))first(...rows.shift().children);
    else first(...rows.splice(0,rows[0].matches(pair)?2:1));
    for(const row of rows){
      const parts=[...row.children].filter(e=>!e.matches('dialog,script,style,[hidden]'));
      if(row.matches('.gift-dept,.dispatch-post,.dispatch-portraits')){
        const opening=parts.shift();
        group(...opening.children);
        // Old project links should frame the first spread without the next
        // spread intruding at the bottom of the window.
        const firstTop=row.getBoundingClientRect().top;
        const nextTop=parts[0].getBoundingClientRect().top-firstTop+parseFloat(getComputedStyle(row).scrollMarginTop);
        if(nextTop<innerHeight-1)issues.push([name(row),'next spread intrudes',Math.round(innerHeight-nextTop)]);
        if(row.matches('.dispatch-post')){
          const pairs=[...parts.shift().children];
          for(let i=0;i<pairs.length;i+=2)group(...pairs.slice(i,i+2));
        }
        each(parts);
      }else if(row.matches('.antique-atlas,.december-post,.cobra-rig')){
        group(parts[0],parts[1]);
        each(parts.slice(2));
      }else if(row.matches('.hr-shifts,.hr-paper,.rail-engine,.dispatch-cinema')){
        each(parts);
      }else if(row.matches('.hr-workbench')){
        group(parts[0]);
        each(all('.hr-tool',row));
      }else if(row.matches('.hr-setup')){
        each(parts.slice(0,-2));
        group(...parts.slice(-2));
      }else if(row.matches('.otr-graphics,.december-quiz,.spring-page')){
        for(let i=0;i<parts.length;i+=2)group(parts[i],parts[i+1]);
      }else if(row.matches('.rail-foyer,.rail-platform')){
        group(parts[0],parts[1]);
        each(parts.slice(2));
      }else if(row.matches('.rail-transit,.sun-modes')){
        group(parts[0]);
        group(...parts.slice(1));
      }else if(row.matches('.plant-chain')){
        group(parts[0].children[0]);
        group(parts[0].children[1],parts[1]);
      }else if(row.matches('.dispatch-motion')){
        group(row.querySelector('header'),row.querySelector('.dispatch-paper'));
        each(all('.dispatch-pairs figure,.dispatch-layers,.dispatch-orbit,.dispatch-globe,.dispatch-trace,.dispatch-separate',row));
        const takes=all('.dispatch-take',row);
        group(row.querySelector('.dispatch-contact header'),takes[0]);
        each(takes.slice(1));
      }else group(row);
    }
    group(root.querySelector('.case-ending'));
  }
  if (options.follow) {
    for(const [target,start,end] of checkLinks){
      const trigger=article.querySelector('a[href="#'+CSS.escape(target.id)+'"]');
      trigger.click();
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const top=target.getBoundingClientRect().top;
      if(top+start < reserve-1)issues.push([target.id,'link hides beginning',Math.ceil(reserve-top-start)]);
      if(top+end > innerHeight+1)issues.push([target.id,'link hides end',Math.ceil(top+end-innerHeight)]);
      if(!location.hash.endsWith(target.id))issues.push([target.id,'wrong URL',0]);
    }
  }
  return {units,issues,links:checkLinks.length};
}
module.exports={settle,measure};
