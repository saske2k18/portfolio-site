const {local,esc}=require('../layout.cjs');

// Coordinates are relative to the 661 × 369 illustration in the Figma file.
// The preview also has a mask at (298,198) on the 1416 × 552 artboard.
const layouts=[
  {width:684,x:171,y:189},
  {width:1416,x:457,y:207,mask:[298,198,804,521]},
  {width:1665,x:1134.9982,y:189}
];

function cut({width,x,y,mask}){
  const w=Math.min(661,width-x),h=552-y;
  const crop=mask?
    `<ellipse cx="${mask[0]-x+mask[2]/2}" cy="${mask[1]-y+mask[3]/2}" rx="${mask[2]/2}" ry="${mask[3]/2}"/>`:
    `<rect x="-2" y="-2" width="${w+2}" height="${h+2}"/>`;
  // Intersect the oval with the bottom edge of the layout.
  const extent=mask?mask[0]-x+mask[2]/2*(1+Math.sqrt(1-((552-mask[1])*2/mask[3]-1)**2)):w;
  const id='console-visible-'+width;
  return `<svg viewBox="0 0 661 369" aria-hidden="true">
    <defs>
      <clipPath id="${id}-limit"><rect width="661" height="${h}"/></clipPath>
      <mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="661" height="369">
        <rect width="661" height="369" fill="#fff"/>
        <g fill="#000">${crop}</g>
        <rect y="${h}" width="661" height="${369-h}" fill="#fff"/>
      </mask>
    </defs>
    <rect width="661" height="369" fill="#031e3bd6" mask="url(#${id})"/>
    <g class="cab-cut" fill="none" stroke="#ffd28c" stroke-width="2.5">${mask?`<g clip-path="url(#${id}-limit)">${crop}</g><path d="M0 ${h}H${extent}"/>`:crop}</g>
  </svg>`;
}

module.exports=function cab(ctx,block){
  const {t,lang,image,label}=ctx;
  const {heading,tabs,enlarge}=require('./controls.cjs')(ctx);
  const [drawing,...cards]=block.assets;
  const items=cards.map((a,i)=>({name:local(a,lang).title,layout:layouts[i],card:local(a,lang)}));
  const sizes='(max-width:760px) 90vw, 43vw';
  return `<section class="feed-cab" id="cab-framing">
    ${heading(block)}
    ${tabs(items,({layout,card},i)=>`<div class="cab-pair">
      <figure>
        <figcaption><span>${t('Граница обрезки','Crop boundary')}</span><span>661 × 369</span></figcaption>
        <div class="cab-grid">
          ${image(drawing,false,sizes,label(drawing))}
          ${cut(layout)}
        </div>
      </figure>
      <figure>
        <figcaption><span>${t('Макет из Figma','Figma layout')}</span><span>${layout.width} × 552</span></figcaption>
        <div class="cab-layout${i?'':' cab-layout-post'}">${enlarge(card,false,sizes)}</div>
      </figure>
      <p>${esc(card.note)}</p>
    </div>`,{kind:'cab-sizes',name:t('Кадрирование кабины','Cropping the cab'),index:1})}
  </section>`;
};
