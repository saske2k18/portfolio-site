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
  // A chapter is a group only when its author marks it as such. Outside
  // a group a single drawing still opens in the ordinary full-screen viewer.
  const counter=zoom.querySelector('.zoom-index');
  let group=[], index=0, touch=null;
  function showImage(i) {
    if(i<0||i>=group.length)return;
    const button=group[i];
    index=i;
    picture.src=button.dataset.zoom;
    picture.alt=button.dataset.alt||button.querySelector('img')?.alt||button.getAttribute('aria-label');
    zoom.querySelector('p').textContent=picture.alt;
    counter.textContent=group.length>1 ? (i+1)+' / '+group.length : '';
    setSize(false);
  }
  on(root,'click',event=>{
    const button=event.target.closest('[data-zoom]');
    if(!button)return;
    const container=button.closest('[data-gallery]');
    group=container ? Array.from(container.querySelectorAll('[data-zoom]')).filter(node=>node.getClientRects().length) : [button];
    showImage(group.indexOf(button));
    button.focus({preventScroll:true});
    zoom.showModal();
  });
  on(zoom,'keydown',event=>{
    if(group.length<2||event.ctrlKey||event.metaKey||event.altKey||zoom.classList.contains('is-large'))return;
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault();
      showImage(index+(event.key==='ArrowRight'?1:-1));
    }
  });
  on(picture,'touchstart',e=>{
    touch=e.touches.length===1 && !zoom.classList.contains('is-large') ? e.touches[0] : null;
  },{passive:true});
  on(picture,'touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.8)showImage(index+(dx<0?1:-1));
    touch=null;
  },{passive:true});
  on(zoom,'close',()=>{group=[];touch=null;picture.removeAttribute('src')});
  on(root,'play',e=>root.querySelectorAll('video').forEach(v=>{if(v!==e.target)v.pause()}),{capture:true});
  setDefaultCaptions(root);
  bindControls(root,on);
  if(root.querySelector('[data-offer]'))bindOffer(root,on,en);
  if(root.querySelector('.dispatch'))bindMotion(root,on,en);
  if(root.querySelector('.castle-route'))bindCastle(root,on,en);
  const disposeReader=root.querySelector('.vcat')?bindCatalog(root.querySelector('.vcat')):null;
  return ()=>{root.dispatchEvent(new Event('case:dispose'));disposeReader?.();controller.abort();root.querySelectorAll('video').forEach(v=>v.pause());};
}
