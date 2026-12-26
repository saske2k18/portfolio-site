const {esc}=require('../layout.cjs');
const time=v=>Math.floor(v/60).toString().padStart(2,'0')+':'+(v%60).toFixed(1).padStart(4,'0');
module.exports=function sequence({t,image,label,asset},movie,cues,options={}) {
  const {name=t('Выберите кадр','Pick a frame'),className='',content=asset(movie)}=options;
  return `<div class="cue-player ${className}" data-cue-player>
    ${options.duration?`<div class="film-launch" data-duration="${esc(options.duration)}">${content}</div>`:content}
    <div class="cue-rack">
      <span class="cue-prompt">${esc(name)}</span>
      <div class="cue-list" role="group" style="--clips:${cues.length}" aria-label="${esc(name)}">
        ${cues.map((a,i)=>`<button type="button" class="cue-mark" data-cue="${a.at}" aria-pressed="false">
          ${image(a,false,'(max-width: 700px) 36vw, 18vw')}
          <span><b>${esc(time(a.at))}</b>${esc(label(a))}</span></button>`).join('')}
      </div>
    </div>
  </div>`;
};
