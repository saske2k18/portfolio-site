const {esc}=require('../layout.cjs');

/** Stops on the requested frame. A native video player remains available. */
module.exports=function frames({asset,t},clip,{fps,count,start=1,name,duration,cropLabel,overlay=''}) {
  const hint=t('Номер кадра','Frame number');
  const stills=clip.stills?` data-stills="${esc(JSON.stringify(clip.stills))}"`:'';
  const nameplate=cropLabel?`<button type="button" aria-pressed="false" data-rail-crop>${esc(cropLabel)}</button>`:esc(name);
  const caption=stills?`<span data-frame-name>${nameplate}</span><button class="frame-open" type="button" hidden>${t('Увеличить кадр','Enlarge frame')} <span aria-hidden="true">↗</span></button>`:nameplate;
  return `<figure class="frame-reader" data-frames data-fps="${fps}"${stills}>
    ${duration?`<div class="film-launch" data-duration="${esc(duration)}">${asset(clip)}${overlay}</div>`:asset(clip)}
    <div class="frame-scrub">
      <button type="button" data-jump="-1" aria-label="${t('На кадр назад','Previous frame')}">←</button>
      <input type="range" min="1" max="${count}" value="${start}" aria-label="${hint}">
      <button type="button" data-jump="1" aria-label="${t('На кадр вперёд','Next frame')}">→</button>
    </div>
    <figcaption><span>${caption}</span><span><span data-frame>${String(start).padStart(3,'0')}</span> / ${count}</span></figcaption>
  </figure>`;
};
