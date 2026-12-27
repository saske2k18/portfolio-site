const {esc,mobileSource,img}=require('../layout.cjs');

/** Each figure has a static caption. The selected panel owns its media. */
function controls({p,asset,image,t,label}) {
  function picture(wide,tall,eager=false,sizes='100vw',breakpoint=700) {
    const {variants=[],width,height}=p.imageMetadata[tall.src];
    const sources=[...variants.filter(v=>v.width<width),{width,url:tall.src}];
    return `<picture>${mobileSource(p,tall.src,sizes,breakpoint)}<source media="(max-width:${breakpoint}px)" sizes="${sizes}" width="${width}" height="${height}" srcset="${sources.map(v=>esc(v.url)+' '+v.width+'w').join(', ')}">${img(p,wide.src,label(wide),sizes,eager)}</picture>`;
  }
  const enlarge=(a,eager=false,sizes='(max-width: 760px) 90vw, 70vw')=>a.video?asset(a):`<button class="study-image" data-zoom="${esc(a.src)}" type="button" aria-label="${t('Рассмотреть','Enlarge')} · ${esc(label(a))}">${image(a,eager,sizes)}<span aria-hidden="true">↗</span></button>`;
  const heading=(b,kicker='')=>`<header class="study-heading">${kicker?`<span class="study-index">${esc(kicker)}</span>`:''}<h2>${esc(b.title)}</h2><p>${esc(b.text)}</p></header>`;
  const tabs=(items,render,options={})=>{
    const {index=0,kind='',name=''}=options;
    // Alternate views may use the same video panel without changing its source.
    const activePanel=items[index].share??index;
    const nav=items.map((it,i)=>`<button type="button" data-choice="${i}"${it.share==null?'':` data-shared-panel="${it.share}"`} aria-pressed="${i===index}">${it.tab||esc(it.name)}</button>`).join('');
    return `<div class="study-choice ${kind}" data-options>
      <div class="study-choices" role="group" aria-label="${esc(name)}">${nav}</div>
      <div class="study-panels" aria-live="polite">${options.backdrop||''}
        ${items.map((it,i)=>it.share!=null?'':`<div class="study-panel" data-choice-panel="${i}"${i===activePanel?'':' hidden'}>${render(it,i)}</div>`).join('\n')}
      </div>
    </div>`;
  };
  return {enlarge,heading,tabs,picture};
}
module.exports=controls;
