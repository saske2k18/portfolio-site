const {local} = require('../layout.cjs');
const edition = require('./edition.cjs');
module.exports=function occasions(ctx) {
  const {p,e,t,lang,blocks,asset}=ctx;
  const {art,cover,head,spread,zoom,role,B,esc,num,link}=edition(ctx);
  const a=k=>B(k).assets;
  const groups=['profession','railway','calendar'];
  const movies=p.motion.entries.map((m,i)=>({...local(m,lang),i}));
  const film=m=>`<figure id="film-${m.i}" class="dispatch-film" data-group="${m.group}">
      <a href="${esc(m.url)}" data-film data-width="${m.width}" data-height="${m.height}" aria-label="${t('Смотреть','Play')} · ${esc(m.title)}">
        ${art({src:m.poster},'(max-width:780px) '+(m.group!=='calendar'&&movies.find(x=>x.group===m.group)===m?'90vw':'45vw')+', '+(m.group==='calendar'?'(max-width:1060px) 30vw, 22vw':'30vw'),false,'')}
        <span aria-hidden="true">${num(Math.round(m.duration))} ${t('с','s')}</span>
      </a>
      <figcaption>${esc(m.title)}</figcaption>
    </figure>`;
  const reel=asset({video:e.demo,src:a('social-graphics')[0].src,alt:'Нарезка поздравительных роликов ВНИИЖТ',altEn:'A reel of animated greetings for VNIIZhT',width:1280,height:720});
  const names=[
    ['social-graphics',t('Посты и баннеры','Posts and banners')],
    ['railway-portraits',t('Портреты учёных','Portraits')],
    ['in-motion',t('Анимация','Animation')],
    ['figma-frames',t('Из открытки в ролик','From card to film')],
    ['films',t('Все 30 роликов','All 30 films')]
  ];
  const formats=blocks.filter(b=>b.type==='series');
  const poster=b=>`<section class="press-design" id="${b.anchor}" data-gallery>
    <div>${zoom(b.assets[0],'(max-width:780px) 44vw, 23vw')}<div>${zoom(b.assets[1],'(max-width:780px) 44vw, 23vw')}${zoom(b.assets[2],'(max-width:780px) 44vw, 23vw')}</div></div>
    <div><h3>${esc(b.title)}</h3><p>${esc(b.text)}</p></div>
  </section>`;
  const portrait=k=>`<figure>${asset(a(k)[0])}<figcaption><h3>${esc(B(k).title)}</h3><p>${esc(B(k).text)}</p></figcaption></figure>`;
  const story=k=>`<div class="dispatch-trace" data-gallery>${head(B(k))}<div>${spread(B(k).cues,22)}</div></div>`;
  // Pair the actual cards with the three milestones of the corresponding film.
  const proof=asset=>{
    const item=local(asset,lang);
    const stills=item.marks.map(([frame,caption])=>{
      const alt=caption+' · '+t('кадр ','frame ')+frame;
      return {src:item.stills[frame],alt,altEn:alt,frame,caption};
    });
    const opener=item.alternative||asset;
    return `<section class="dispatch-take" id="${item.anchor}" data-gallery>
      <div class="dispatch-label">
        <h3>${esc(item.caption)}</h3>
        <p>${esc(item.alternative?t('В движении Земля ненадолго закрывает пятёрку. В финале я развёл их по высоте, чтобы «65» снова читалось целиком.','The Earth briefly covers the 5. At the end I move it up to make the full number legible again.'):item.note)}</p>
        <a class="cross-link" href="#film-${item.film}">${t('Ролик целиком','Full film')} · ${num(Math.round(movies[item.film].duration))} ${t('с','s')} ↓</a>
      </div>
      <div class="dispatch-negative">
        <figure>${zoom(opener,18)}<figcaption>${t('Открытка','Still design')}</figcaption></figure>
        ${spread(stills,18,f=>`<b>${String(f.frame).padStart(3,'0')}</b> ${esc(f.caption)}`)}
      </div>
    </section>`;
  };
  const quality=a('quality-motion');
  const iconPairs=[[5,1],[3,4],[2,6]];
  const circle=`<section class="dispatch-globe bleed inset" id="quality-in-motion" data-cue-player>
    <div>${asset(quality[0])}</div>
    <div>
      ${head(B('quality-motion'),t('Всемирный день качества','World Quality Day'))}
      <div class="dispatch-signs" role="group" aria-label="${t('Появление знаков','Icon entrances')}">
        ${[30,39,54].map((frame,i)=>{
          const icons=iconPairs[i].map(index=>quality[index]);
          const label=icons.map(ctx.label).join(', ');
          return `<button type="button" aria-pressed="false" aria-label="${t('Кадр','Frame')} ${frame} · ${esc(label)}" data-cue="${(frame-.5)*1001/30000}">
           <span>${icons.map(x=>art(x,9,false,'')).join('')}</span>
           <b>${t('Кадр','Frame')} ${frame}</b>
          </button>`;
        }).join('')}
      </div>
    </div>
  </section>`;
  return `<article class="editorial dispatch">
    <header class="dispatch-start">
      <div class="dispatch-line"><span>${esc(e.context)}</span><span>${esc(p.date)}</span></div>
      <h1>${t('По случаю','Mark the occasion')}</h1>
      <div class="dispatch-splash">
        <div>${cover(58,t('Серия праздничных карточек и портрет учёного','Greeting cards and a scientist’s portrait'))}</div>
        <div class="dispatch-context">${role()}
          <nav aria-label="${t('В этом выпуске','In this issue')}">${names.map(([id,n])=>`<a href="#${id}">${n}</a>`).join('')}</nav>
        </div>
      </div>
    </header>
    <section class="dispatch-post" id="social-graphics">
      <section class="chapter-opening">
        <header><h2>${t('Графика для соцсетей','Social graphics')}</h2><p>${t('Восемь сюжетов для ленты и сайта. У каждого есть карточка, широкое превью и шапка статьи со свободным полем под текст.','Eight stories for the feed and website. Each has a post, a wide preview and an article header with space for a headline.')}</p></header>
        <div class="dispatch-layouts">${formats.slice(0,2).map(poster).join('')}</div>
      </section>
      <div class="dispatch-layouts">${formats.slice(2).map(poster).join('')}</div>
      <section class="dispatch-linework" id="transport-layers" data-gallery>
        <div>
          ${zoom(a('space')[3],42)}
          ${zoom(a('industry')[3],28)}
        </div>
        <div>
          ${head(B('type'),t('Исходные рисунки','Source illustrations'))}
          ${zoom(a('type')[0],40)}
        </div>
      </section>
      <section class="dispatch-drive" id="driver" data-gallery>
        ${zoom(a('driver-crop')[0],45)}<div>${head(B('driver-crop'))}${spread(a('driver-crop').slice(1),36)}</div>
      </section>
      <section class="dispatch-workplace" id="workplace" data-gallery>
        <p>${t('Шапка для новости о рабочем пространстве. В ленте заголовок уже стоит над столами, на сайте он приходит из текста статьи.','A news header about the new workspace. The feed preview carries its own title, while the website takes the headline from the article.')}</p>
        ${spread(a('promos'),34)}
      </section>
      <section class="dispatch-type" id="news" data-gallery>
        <h3>${t('Заголовок в одну, две и три строки','One, two and three lines')}</h3>
        <div>${spread(a('lettering').slice(0,9),28)}</div>
        <p>${t('Отступ до красной черты во всех трёх постах — 55 пикселей. Её высоту я подгонял под число строк.','The red line sits 55 pixels from the edge of each post. I varied its height to match the number of lines.')}</p>
      </section>
    </section>
    <section id="railway-portraits" class="dispatch-portraits bleed inset">
      <section class="chapter-opening">
        <header><div><span>${t('Волшебники стальных магистралей','Wizards of the Railways')}</span>
         <h2>${t('Портреты учёных','Portraits of scientists')}</h2></div>
         <p>${t('Три заставки по 15 секунд. В каждой я соединяю портрет героя с его работой через схему путей, архивную фотографию или фрагмент карты.','Three 15-second openers. In each, a track diagram, an archive photograph or part of a map links the scientist’s face to their work.')}</p></header>
        <div class="portraits-film">${['railway-portraits','album','atlas'].map(portrait).join('')}</div>
      </section>
      <section class="portrait-press">
        ${head(B('headers'))}
        <div class="portraits-headers" data-gallery>${spread(a('headers'),45)}</div>
      </section>
    </section>
    <section id="in-motion" class="dispatch-motion">
      <header><h2>${t('Из ленты в сторис','From feed to Stories')}</h2>
      <p>${t('Слева исходный макет, справа вертикальный. Для каждого формата я заново ставил объекты в кадре и подбирал траекторию движения.','Each pair shows the feed layout on the left and the vertical version on the right. I repositioned the objects and adjusted their motion for each format.')}</p></header>
      <div class="dispatch-paper" data-gallery>
        <div>${zoom(a('lettering')[1],25)}${zoom(a('lettering')[9],19)}</div>
        <div>${zoom(a('lettering')[2],25)}${zoom(a('lettering')[10],19)}</div>
      </div>
      <div class="dispatch-pairs">${a('stories').map(x=>{
        const item=local(x,lang);
        return `<figure>${asset(x)}<figcaption><h3>${esc(item.short)}</h3><p>${esc(item.note)}</p></figcaption></figure>`
      }).join('')}</div>
      <section class="dispatch-layers" id="transport-film" data-gallery>
        <div>${head(B('transport-film'))}${asset(a('transport-film')[3])}</div>
        <div>${spread(a('transport-film').slice(0,3),28)}</div>
      </section>
      <section class="dispatch-contact" id="figma-frames">
        <div class="dispatch-orbit" data-gallery>
          ${zoom(a('posters')[0],25)}
          <div>${head({title:t('Два неба для одного космонавта','Two skies for the same astronaut'),text:t('В первом варианте Земля заполняет правую половину открытки. К юбилею я поднял её выше и освободил место для цифр.','In the first design the Earth fills the right half of the card. I moved it up for the anniversary to make room for the number.')})}</div>
          ${zoom(a('posters')[0].alternative,25)}
        </div>
        <header><h2>${esc(B('posters').title)}</h2><p>${t('Пять примеров из Figma и After Effects. Сначала идёт статичная карточка, за ней три кадра, на которых меняется композиция.','Five studies from Figma and After Effects. Each row starts with a still design and follows three points in the animation.')}</p></header>
        ${a('posters').map(proof).join('')}
      </section>
      ${circle}
      <div class="dispatch-traces">${['train','welding','invention'].map(story).join('')}</div>
      <div class="dispatch-separate" data-gallery>${['sound','lamp'].map(k=>`<section>${head(B(k))}<div>${spread(a(k),26)}</div></section>`).join('')}</div>
    </section>
    <section class="dispatch-cinema bleed inset" id="films">
      <header><div><h2>${t('30 роликов','30 short films')}</h2>
        <p>${t('В тридцатисекундной нарезке собраны фрагменты серии. Ниже можно посмотреть каждый ролик целиком.','The 30-second reel brings together highlights. Every film is available in full below.')}</p>
        <nav aria-label="${t('Темы','Subjects')}">${groups.map(g=>`<a href="#films-${g}">${esc(movies.find(m=>m.group===g).label)}</a>`).join('')}</nav>
      </div>${reel}</header>
      ${groups.map(g=>`<section id="films-${g}" class="dispatch-pool"><h3>${esc(movies.find(m=>m.group===g).label)}</h3>
        <div>${movies.filter(m=>m.group===g).map(film).join('')}</div></section>`).join('')}
    </section>
    <div class="dispatch-foot">${link('railway-dictionary',t('Железнодорожный словарь','Railway Dictionary'))}${link('railway-scenes',t('Железная дорога в миниатюре','Railway in Miniature'))}</div>
  </article>`;
};
