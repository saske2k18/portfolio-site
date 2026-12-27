// Load a full movie only on request. The anchor remains usable without JS.
export function bindMotion(section,on) {
  on(section,'click',event=>{
    const link=event.target.closest('a[data-film]');
    if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    event.preventDefault();
    const movie=document.createElement('video');
    movie.playsInline=true;
    movie.controls=true;
    movie.width=Number(link.dataset.width);
    movie.height=Number(link.dataset.height);
    movie.poster=link.querySelector('img').currentSrc||link.querySelector('img').src;
    movie.setAttribute('aria-label',link.nextElementSibling.textContent);
    movie.src=link.href;
    link.replaceWith(movie);
    movie.focus({preventScroll:true});
    movie.play().catch(()=>{ /* Keep the native play button available. */ });
  });
}
