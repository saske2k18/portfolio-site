module.exports=function winterGlobe(ctx,globe){
  const {t,image}=ctx;
  const {heading,enlarge,tabs}=require('./controls.cjs')(ctx);
  const [feed,story,preview,banner]=globe.assets;
  const choices=[t('Обрезать пост','Crop the post'),t('Сторис','Story layout')].map(name=>({name}));
  const feedSize='(max-width:740px) 90vw,min(47vw,610px)';
  const compare=tabs(choices,(_,i)=>i?`<figure>
    ${enlarge(story,false,'(max-width:740px) min(86vw,350px),min(34vw,390px)')}
    <figcaption>${t('Сторис · 1080 × 1920','Story · 1080 × 1920')}</figcaption>
  </figure>`:`<figure>
    <div class="globe-slice">${image(feed,false,'(max-width:740px) min(192vw,780px),min(76vw,860px)',t('Пробная обрезка поста. В кадре помещается только часть композиции.','A trial crop fits only part of the original composition.'))}</div>
    <figcaption><label>${t('Сдвиг кадра','Move crop')}<input type="range" min="0" max="100" step="1" value="50"></label></figcaption>
  </figure>`,{kind:'globe-crop',name:t('Пост в формате 9:16','The post in a 9:16 frame'),index:1});
  return `<section class="frost-globe" id="winter-globe">
    <div class="globe-match">
      <div>
        ${heading(globe,t('Снежный шар · 2027','Snow globe · 2027'))}
        <figure class="globe-feed">
          <div>${enlarge(feed,false,feedSize)}<i aria-hidden="true"></i></div>
          <figcaption>${t('Пост · 1368 × 1104','Post · 1368 × 1104')}</figcaption>
        </figure>
      </div>
      ${compare}
    </div>
    <div class="globe-bands">
      <figure>
        ${enlarge(preview,false,'(max-width:740px) 90vw,44vw')}
        <figcaption>${t('В превью я поменял местами шар и текст. Взгляд идёт от крупной даты слева к зданию внутри шара.','I reversed the order in the preview. The large date on the left leads to the building inside the globe.')}</figcaption>
      </figure>
      <figure>
        ${enlarge(banner,false,'(max-width:740px) 90vw,44vw')}
        <figcaption>${t('В шапке я уменьшил шар до 414 пикселей по ширине и сдвинул вправо, оставив место для заголовка.','For the header I reduced the globe to 414 pixels wide and moved it to the right, leaving room for a title on the left.')}</figcaption>
      </figure>
    </div>
  </section>`;
};
