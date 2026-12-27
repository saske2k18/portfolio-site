const edition = require('./edition.cjs');
module.exports=function stone(ctx) {
  const {blocks,t,e,title}=ctx;
  const {zoom,spread,head,esc,role,A,art}=edition(ctx);
  const {picture}=require('./controls.cjs')(ctx);
  const variants=[
    t('Светлая галька','Light pebble'),
    t('Графитовый серый','Graphite grey'),
    t('Чёрный сланец','Black slate')
  ];
  const [cut,edge,dims,finishes,garden]=blocks;
  const label=t('Размеры плиты в миллиметрах','Slab dimensions in millimetres');
  return `<article class="editorial zstone">
    <header class="slab-hero bleed">
      <div class="slab-title"><p>ZKING &nbsp; / &nbsp; ${t('Предметная реклама','Product film')}</p>
       <h1>${title}</h1>
       <div><span>3D &nbsp; / &nbsp; Blender</span><span>00:28</span></div>
      </div>
      ${picture(A(4,1),A(4,2),true,'100vw',670)}
    </header>
    <div class="slab-info">${role()}</div>
    <section class="slab-materials" data-gallery>
      <div>${art({src:ctx.p.coverImage},54,false,t('Три отделки на зелёном фоне','Three finishes on green'))}</div>
      <div><h2>${t('Три поверхности','Three surfaces')}</h2>
       <ol>${variants.map((v,i)=>`<li><span>0${i+1}</span>${v}</li>`).join('')}</ol>
       <div class="slab-size" aria-label="${label}">990 × 330 × 55 ${t('мм','mm')}</div>
      </div>
    </section>
    <section class="slab-film bleed inset">
     <header>${head(cut)}<span>${t('Финальный монтаж','Final cut')} &nbsp; 00:28</span></header>
     ${zoom(A(0))}<div data-gallery>${spread(cut.cues,23)}</div>
    </section>
    <section class="slab-process" data-gallery>
      <div>${head(edge)}${zoom(A(1,4),58)}</div>
      <div>${spread(edge.assets.slice(0,4),24)}</div>
    </section>
    <section class="slab-scale" data-gallery>
      ${head(dims)}<div>${spread(dims.assets,45,(a,i)=>i?t('Камни по краям','Rocks at the edges'):t('Скала за плитой','Rock backdrop'))}</div>
    </section>
    <section class="slab-turn bleed inset">
      <header>${head(finishes)}${zoom(A(3,1),50)}</header>
      <div>${spread(finishes.assets.slice(2),31,(a,i)=>[t('Движение','Movement'),t('Материал','Material'),t('Свет и графика','Lighting and graphics')][i])}</div>
    </section>
    <section class="slab-path" data-gallery>
      <div>${head(garden)}${zoom(A(4,7),53)}</div>
      <div class="slab-triptych">${[2,4,6].map((j,i)=>`<figure>${zoom(A(4,j),31)}<figcaption>${variants[i]}</figcaption></figure>`).join('')}</div>
    </section>
    <section class="slab-tail">
      ${zoom(A(0,1),58)}
      <div><h2>${t('Дорожка без титров','The path without titles')}</h2>
       <p>${t('Во второй монтажной версии оставил только движение камеры и самих плит. В финале поворот выводит зрителя из студии в сад.','The second edit follows the camera and the slabs alone. In the final shot their turn carries the scene from the studio into the garden.')}</p>
      </div>
    </section>
  </article>`;
};
