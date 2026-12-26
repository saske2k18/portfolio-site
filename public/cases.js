import {setDefaultCaptions} from '../src/default-captions.js';
import {bindControls} from './case-controls.js';
import {bindOffer} from './offers.js';
import {bindMotion} from './social-motion.js';
import {bindCastle} from './castle.js';
import {bindCatalog} from './vniizht.js';
export function mountCase(root) {
  const en=document.documentElement.lang==='en';
  const controller=new AbortController();
  const on=(node,event,handler,options={})=>node?.addEventListener(event,handler,{...options,signal:controller.signal});
  const zoom=root.querySelector('.folio-lightbox');
  const picture=zoom.querySelector('img');
  const size=zoom.querySelector('[data-scale]');
  function setSize(large) {
    zoom.classList.toggle('is-large',large);
    size.textContent=large?(en?'Fit image −':'Вписать −'):(en?'Zoom in +':'Увеличить +');
    zoom.querySelector('.zoom-canvas').scrollTo(0,0);
  }
  on(size,'click',()=>setSize(!zoom.classList.contains('is-large')));
  on(picture,'click',()=>size.click());
  on(zoom.querySelector('[data-dismiss]'),'click',()=>zoom.close());
  on(root,'click',event=>{
    const button=event.target.closest('[data-zoom]');
    if(!button)return;
    picture.src=button.dataset.zoom;
    picture.alt=button.dataset.alt||button.querySelector('img')?.alt||button.getAttribute('aria-label');
    zoom.querySelector('p').textContent=picture.alt;
    setSize(false);
    // A pointer click in WebKit does not focus a button. Give the native
    // dialog a return target for both the close button and Escape.
    button.focus({preventScroll:true});
    zoom.showModal();
  });
  on(root,'play',e=>root.querySelectorAll('video').forEach(v=>{if(v!==e.target)v.pause()}),{capture:true});
  setDefaultCaptions(root);
  bindControls(root,on);
  if(root.querySelector('[data-offer]'))bindOffer(root.querySelector('[data-offer]'),on,en);
  if(root.querySelector('.motion-page'))bindMotion(root,on,en);
  if(root.querySelector('.castle-route'))bindCastle(root,on,en);
  const disposeReader=root.querySelector('.vcat')?bindCatalog(root.querySelector('.vcat')):null;
  return ()=>{disposeReader?.();controller.abort();root.querySelectorAll('video').forEach(v=>v.pause());};
}
