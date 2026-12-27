const {esc,num}=require('../layout.cjs');

/** Each figure has a static caption. The selected panel owns its media. */
function controls({p,asset,image,t,label}) {
  function picture(wide,tall,eager=false,sizes='100vw',breakpoint=700) {
    const {variants=[],width,height}=p.imageMetadata[tall.src];
    const sources=[...variants.filter(v=>v.width<width),{width,url:tall.src}];
    return `<picture><source media="(max-width:${breakpoint}px)" sizes="${sizes}" width="${width}" height="${height}" srcset="${sources.map(v=>esc(v.url)+' '+v.width+'w').join(', ')}">${image(wide,eager,sizes)}</picture>`;
  }
  const enlarge=(a,eager=false,sizes='(max-width: 760px) 90vw, 70vw')=>a.video?asset(a):`<button class="study-image" data-zoom="${esc(a.src)}" type="button" aria-label="${t('Рассмотреть','Enlarge')} · ${esc(label(a))}">${image(a,eager,sizes)}<span aria-hidden="true">↗</span></button>`;
  const heading=(b,kicker='')=>`<header class="study-heading">${kicker?`<span class="study-index">${esc(kicker)}</span>`:''}<h2>${esc(b.title)}</h2><p>${esc(b.text)}</p></header>`;
  const tabs=(items,render,options={})=>{
    const {index=0,kind='',name='',loop=false}=options;
    // Alternate views may use the same video panel without changing its source.
    const activePanel=items[index].share??index;
    const nav=items.map((it,i)=>`<button type="button" data-choice="${i}"${it.share==null?'':` data-shared-panel="${it.share}"`} aria-pressed="${i===index}">${it.tab||esc(it.name)}</button>`).join('');
    const step=(direction,icon)=>`<button type="button" data-shift="${direction}" aria-label="${direction<0?t('Назад','Previous'):t('Вперёд','Next')}">${icon}</button>`;
    return `<div class="study-choice ${kind}" data-options>
      <div class="study-choices" role="group" aria-label="${esc(name)}">${nav}</div>
${loop?`      <div class="study-paging">${step(-1,'←')}<span data-readout>${num(index+1)} / ${num(items.length)}</span>${step(1,'→')}</div>`:''}
      <div class="study-panels" aria-live="polite">${options.backdrop||''}
        ${items.map((it,i)=>it.share!=null?'':`<div class="study-panel" data-choice-panel="${i}"${i===activePanel?'':' hidden'}>${render(it,i)}</div>`).join('\n')}
      </div>
    </div>`;
  };
  const compare=(a,b,key,initial=50,sizes)=>`<div class="study-compare" style="--split:${initial}%">
    <div class="compare-stack">
      ${image(b,false,sizes)}${image(a,false,sizes)}
      <span class="compare-handle" aria-hidden="true"><i>↔</i></span>
      <input type="range" min="0" max="100" step="1" value="${initial}" aria-label="${esc(key)}">
    </div>
    <div class="compare-links">${[a,b].map(item=>`<button type="button" data-zoom="${esc(item.src)}" data-alt="${esc(label(item))}">${esc(label(item))} ↗</button>`).join('')}</div>
  </div>`;
  return {enlarge,heading,tabs,compare,picture};
}
module.exports=controls;

