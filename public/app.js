import chapterAliases from '../src/chapter-aliases.json';
import aliases from '../src/project-aliases.json';
import { renderSplitHome } from './split-home-v2.js';

const lang=document.documentElement.lang;
const en=lang==='en';
const q=selector=>document.querySelector(selector);
const project=q('#project-modal');
const body=q('#modal-project-body');
const toggle=q('.nav-toggle');
const nav=q('.main-nav');
const update=renderSplitHome();

function menu(open) {
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',en?(open?'Close menu':'Open menu'):(open?'Закрыть меню':'Открыть меню'));
  nav.classList.toggle('is-open',open);
}
toggle.addEventListener('click',()=>menu(!nav.classList.contains('is-open')));
document.addEventListener('click',e=>{ if(!toggle.contains(e.target))menu(false) });
document.addEventListener('focusin',e=>{if(!e.target.closest('.site-header'))menu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('is-open')){menu(false);toggle.focus()}
});
matchMedia('(max-width:1100px)').addEventListener('change',()=>menu(false));

let trigger, pending, dispose, style, returnPosition;
function show(dialog, opener){
  trigger=opener || document.activeElement;
  for(const el of [document.documentElement,document.body])el.classList.add('modal-open');
  dialog.classList.add('active');
  dialog.showModal();
  dialog.scrollTop=0;
  dialog.querySelector('[data-close]')?.focus({preventScroll:true});
}
// The sticky title also has an opener, but off-screen titles are inert.
// A shared project link should always lead back to the real cover.
function coverLink(id) {
  return document.getElementById('work-' + id)?.querySelector(':scope > a[data-open]');
}
function hide(dialog) {
  pending?.abort();
  dispose?.();
  dispose=null;
  dialog.classList.remove('active');
  dialog.close();
  if(dialog===project)body.replaceChildren();
  for(const el of [document.documentElement,document.body])el.classList.remove('modal-open');
  let returnTo = trigger;
  if (dialog === project) {
    // After Back, WebKit can scroll to #archive instead of the selected row.
    // A pasted link has no previous position. Resizing can also move the
    // opener into a hidden desktop or mobile layout.
    if (returnPosition?.width === innerWidth && returnPosition.height === innerHeight) {
      window.scrollTo({top: returnPosition.y, behavior: 'instant'});
    } else {
      returnTo = coverLink(trigger.dataset.open);
      returnTo?.scrollIntoView({block: 'center', behavior: 'instant'});
    }
    returnPosition = null;
  }
  if (!returnTo?.getClientRects().length || returnTo.closest('[inert]')) {
    returnTo = toggle.offsetWidth ? toggle : q('.logo');
  }
  returnTo?.focus({preventScroll:true});
  update();
}
let goingBack = false;
function close(dialog) {
  const hasProject = dialog === project && location.hash.startsWith('#project/');
  if (hasProject && history.state?.portfolioDialog) {
    // Let hashChanged close the dialog after history restores the underlying
    // page. Closing earlier lets an #archive jump take focus from the cover.
    if (!goingBack) {
      goingBack = true;
      history.back();
    }
    return;
  }
  hide(dialog);
  if (hasProject) history.replaceState(null, '', location.pathname + location.search);
}
document.querySelectorAll('body > dialog').forEach(dialog=>{
  dialog.addEventListener('cancel',e=>{e.preventDefault();close(dialog)});
  dialog.addEventListener('click',e=>{
    if(e.target.closest('[data-close]')&&!e.target.closest('dialog dialog')) {
      e.preventDefault(); close(dialog);
    }
  });
});
document.querySelectorAll('[data-modal]').forEach(button=>button.addEventListener('click',()=>{
  show(q(button.dataset.modal==='resume'?'#experience-modal':'#contacts-modal'),button);
}));

// Keep only the most recent case sheet. An old request must not restyle
// a different project if the visitor clicks another cover during loading.
function loadStyle(url, signal) {
  if (style?.href === url) return;
  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = url;
    function discard() {
      signal.removeEventListener('abort', discard);
      link.remove();
      reject(new Error('Case styles unavailable'));
    }
    link.onload = () => {
      if (signal.aborted) return;
      signal.removeEventListener('abort', discard);
      style?.remove();
      style = link;
      resolve();
    };
    link.onerror = discard;
    signal.addEventListener('abort', discard, {once:true});
    document.head.append(link);
  });
}
async function open(anchor, push) {
  pending?.abort();
  const controller=pending=new AbortController();
  const {signal}=controller;
  try {
    const request=await fetch(anchor.href,{signal});
    if(!request.ok) throw new Error('Case unavailable');
    const text=await request.text();
    if(signal.aborted)return;
    const doc=new DOMParser().parseFromString(text,'text/html');
    const source=doc.querySelector('.case-root');
    if(!source) throw new Error('Use full page');
    // Build fresh media elements in the live document. Adopting a video from
    // DOMParser can keep the detached document's MEDIA_ERR_SRC_NOT_SUPPORTED.
    const article=document.importNode(source,true);
    const [module]=await Promise.all([import('./cases.js'),loadStyle(doc.querySelector('link[rel=stylesheet]').href,signal)]);
    if(signal.aborted)return;
    if (push) {
      const position = {y: scrollY, width: innerWidth, height: innerHeight};
      history.pushState({portfolioDialog:true, position}, '', '#project/' + anchor.dataset.open);
    }
    returnPosition = history.state?.portfolioDialog ? history.state.position : null;
    body.replaceChildren(article);
    show(project,anchor);
    dispose=module.mountCase(article);
  } catch(error) {
    if(!signal.aborted) location.assign(anchor.href);
  }
}
function hashChanged(){
  goingBack = false;
  const match=location.hash.match(/^#project\/([^/]+)(?:\/([\w-]+))?$/);
  let link;
  if(match) {
    const slug=match[1];
    const moved=Object.hasOwn(aliases,slug);
    const parent=moved?aliases[slug]:slug;
    const former=match[2]||(moved?slug:'');
    const map=Object.hasOwn(chapterAliases,parent)?chapterAliases[parent]:null;
    const chapter=map&&Object.hasOwn(map,former)?map[former]:former;
    if(moved||chapter!==former){
      match[1]=parent;
      match[2]=chapter;
      history.replaceState(history.state,'','#project/'+parent+'/'+chapter);
    }
  }
  try { if (match) link = coverLink(decodeURIComponent(match[1])); } catch {}
  if(!link){if(project.open)hide(project);pending?.abort();return}
  if (!link.hasAttribute('data-dialog-link') || link.closest('[hidden]')) {
    const url = new URL(link.href);
    if (match[2]) url.hash = match[2];
    location.replace(url.href);
    return;
  }
  if(project.open)hide(project);
  open(link,false);
}
q('#portfolio-grid').addEventListener('click',event=>{
  const anchor=event.target.closest('a[data-dialog-link]');
  if(!anchor||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.button!==0)return;
  event.preventDefault();
  open(anchor,true);
});
window.addEventListener('hashchange',hashChanged);
hashChanged();
