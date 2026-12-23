import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const en=document.documentElement.lang==='en';
const media=file=>new URL(file,import.meta.url).href;
const seq={
 phone: ['control','kettle','monitor','settings','presets','scenario'].map((name,i)=>[
  name+'.webp', (en
   ? ['Controls','Smart kettle','Monitoring','Settings','Routine library','Routine editor']
   : ['Управление','Умный чайник','Мониторинг','Настройки','Шаблоны','Редактор'])[i]
 ]),
 watch: en ? [
  ['watch-0.webp','Status','Water and temperature','Water level is on the left and temperature on the right. The icon in the centre identifies the device.'],
  ['watch-1.webp','Reading','21 °C in the kettle','The current reading is separate from target temperatures. You can check the water before choosing a setting.'],
  ['watch-3.webp','Temperature','Six touch targets','I divided the arc into sectors so you can set a temperature without a keyboard or a narrow slider.'],
  ['watch-2.webp','Selection','The dial fills in','Peach fills the arc up to the selected value. The numbers stay in place as the selection changes.']
 ] : [
  ['watch-0.webp','Состояние','Вода и температура','Слева уровень воды, справа температура. Значок в центре напоминает, каким устройством управляешь.'],
  ['watch-1.webp','Показания','В чайнике 21 °C','Текущее значение видно до выбора нагрева. Можно проверить, успела ли остыть вода.'],
  ['watch-3.webp','Температура','Шесть зон касания','Я разделил дугу на секторы, чтобы задать температуру одним касанием без клавиатуры и узкого ползунка.'],
  ['watch-2.webp','Выбор','Дуга заполняется','Персиковая заливка доходит до выбранного значения. Цифры остаются на своих местах при каждом изменении.']
 ]
};
const poses={phone:[[.04,-.22,-.06,-.08,0],[.12,.36,.1,.16,.02],[-.08,-.36,-.14,-.16,.04],[.16,.2,.15,.06,0],[-.1,-.3,.07,-.12,.04],[.07,.34,-.1,.14,.02]],watch:[[.12,-.32,-.08,0,0],[.24,.36,.14,.12,.02],[-.12,-.38,.1,-.12,0],[.2,.2,-.18,.06,.03]]};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,ease=t=>t*t*t*(t*(t*6-15)+10);
const HOLD=1.7, TRANSITION=2.2, CYCLE=HOLD+TRANSITION;
async function mount(kind,host){
 if(!window.WebGL2RenderingContext) {host.classList.add('fallback');return;}
 const canvas=document.createElement('canvas');const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});
 if(!context){host.classList.add('fallback');return;}
 let r;try{r=new T.WebGLRenderer({canvas,context,antialias:true,alpha:true,powerPreference:'high-performance'});}catch{host.classList.add('fallback');return;}
 r.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.5),2));r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1;r.shadowMap.enabled=false;r.shadowMap.type=T.VSMShadowMap;host.append(r.domElement);r.domElement.setAttribute('aria-label',kind==='phone'?(en?'Phone showing six screens':'Трёхмерный телефон со сменой экранов'):(en?'Watch showing four screens':'Трёхмерные часы с четырьмя экранами'));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.1,100);camera.position.set(0,0,14);camera.lookAt(0,0,0);
 const env=new RoomEnvironment(),pm=new T.PMREMGenerator(r);scene.environment=pm.fromScene(env,.025).texture;env.dispose();pm.dispose();scene.add(new T.HemisphereLight(0xffffff,0x4d5a52,1.1));
 const key=new T.DirectionalLight(0xfff1df,3.2);key.position.set(kind==='phone'?2:-4,kind==='phone'?9:6,kind==='phone'?6:8);scene.add(key);const edge=new T.DirectionalLight(0xe1edff,2.6);edge.position.set(5,-1,4);scene.add(edge);
 const model=await new GLTFLoader().loadAsync(media(kind+'-model.glb?v=3')),alignment=new T.Group(),pivot=new T.Group();alignment.rotation.x=Math.PI/2;alignment.add(model.scene);if(kind==='watch')alignment.position.z=1.2;pivot.add(alignment);scene.add(pivot);
 let screen;model.scene.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;if(o.name===(kind==='phone'?'PhoneScreen':'WatchScreen'))screen=o;if(kind==='watch'&&o.material.metalness>.5)o.material.envMapIntensity=1.25;}});
 const frames=await Promise.all(seq[kind].map(async row=>{const tex=await new T.TextureLoader().loadAsync(media(row[0]));tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.anisotropy=r.capabilities.getMaxAnisotropy();return{tex,label:row[1],title:row[2],description:row[3]};}));
 const blend={value:0},nextMap={value:frames[1].tex},mat=new T.MeshBasicMaterial({map:frames[0].tex,side:T.DoubleSide,toneMapped:false});
 mat.onBeforeCompile=s=>{s.uniforms.nextScreen=nextMap;s.uniforms.screenBlend=blend;s.fragmentShader='uniform sampler2D nextScreen;\nuniform float screenBlend;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor *= mix(texture2D(map, vMapUv), texture2D(nextScreen, vMapUv), screenBlend);');};screen.material=mat;
 let needsRender=true;
 const resize=()=>{needsRender=true;const w=host.clientWidth,h=host.clientHeight;r.setSize(w,h);camera.aspect=w/h;camera.position.z=Math.max(kind==='phone'?15.5:12.3,(kind==='phone'?4.7:6.3)/(2*Math.tan(31*Math.PI/360)*camera.aspect));camera.updateProjectionMatrix();};new ResizeObserver(resize).observe(host);resize();
 let visible=true;new IntersectionObserver(es=>{visible=es[0].isIntersecting},{rootMargin:'100px'}).observe(host);host.classList.add('ready');host.querySelector('.loading').remove();
 let paused=reduce;
 const button=document.querySelector(kind==='phone'?'#motion':'#watch-motion');
 function setPaused(next){
  paused=next;
  button.textContent=paused?(en?'▶ Play':'▶ Продолжить'):(en?'Ⅱ Pause':'Ⅱ Пауза');
  button.setAttribute('aria-pressed',String(!paused));
 }
 button.hidden=false;
 setPaused(paused);
 button.onclick=()=>{
  // A paused study must show one legible state, never a blend of two screens.
  if(!paused){elapsed=(Math.floor(elapsed/CYCLE)+(elapsed%CYCLE>=HOLD+TRANSITION/2?1:0))*CYCLE;needsRender=true;}
  setPaused(!paused);
 };
 const label=document.querySelector(kind==='phone'?'#hero-label':'#watch-label');
 const status=document.createElement('div');status.className='screen-status';label.before(status);status.append(label);
 const track=document.createElement('span');track.className='screen-progress';track.setAttribute('aria-hidden','true');const fill=document.createElement('span');track.append(fill);status.append(track);
 const boundsBox=new T.Box3(),corner=new T.Vector3();
 let last=performance.now(),elapsed=0,index=-1,textIndex=-1;const fixed=new URLSearchParams(location.search).has('still'),qa=new T.Quaternion(),qb=new T.Quaternion();const info={triangles:0,model:kind+'-model.glb',screens:frames.length,blend:0,elapsed:0};window.__deviceScenes=window.__deviceScenes||{};window.__deviceScenes[kind]=info;
 info.measureBounds=()=>{let maxX=0,maxY=0;const vertex=new T.Vector3();pivot.updateMatrixWorld(true);pivot.traverse(o=>{if(!o.isMesh)return;const positions=o.geometry.attributes.position;for(let i=0;i<positions.count;i++){vertex.fromBufferAttribute(positions,i).applyMatrix4(o.matrixWorld).project(camera);maxX=Math.max(maxX,Math.abs(vertex.x));maxY=Math.max(maxY,Math.abs(vertex.y));}});return{maxX,maxY};};
 function frame(now){requestAnimationFrame(frame);const dt=Math.max(0,Math.min((now-last)/1000,.05));last=now;if(!visible||document.hidden||((paused||fixed)&&!needsRender))return;
  needsRender=false;
  if(!paused&&!fixed)elapsed+=dt;
  const current=Math.floor(elapsed/CYCLE)%frames.length,next=(current+1)%frames.length,t=ease(Math.max(0,Math.min(1,(elapsed%CYCLE-HOLD)/TRANSITION)));
  if(current!==index){index=current;mat.map=frames[current].tex;nextMap.value=frames[next].tex;}blend.value=ease(Math.max(0,Math.min(1,(elapsed%CYCLE-(HOLD+.7))/.75)));const a=poses[kind][current],b=poses[kind][next];qa.setFromEuler(new T.Euler(...a.slice(0,3)));qb.setFromEuler(new T.Euler(...b.slice(0,3)));pivot.quaternion.copy(qa).slerp(qb,reduce?0:t);pivot.position.set(T.MathUtils.lerp(a[3],b[3],reduce?0:t),T.MathUtils.lerp(a[4],b[4],reduce?0:t),0);
  if(!reduce){pivot.rotateX(Math.sin(elapsed*.43)*.0225);pivot.rotateY(Math.sin(elapsed*.31)*.0375);pivot.rotateZ(Math.sin(elapsed*.27)*.015);pivot.position.y+=Math.sin(elapsed*.36)*.055;}
  const shown=t<.5?current:next;if(shown!==textIndex){textIndex=shown;host.dataset.screen=String(shown);if(kind==='phone')document.querySelector('#hero-label').textContent=`0${shown+1} / ${frames[shown].label}`;else{document.querySelector('#watch-label').textContent=`0${shown+1} / ${frames[shown].label.toUpperCase()}`;document.querySelector('#watch-title').textContent=frames[shown].title;document.querySelector('#watch-description').textContent=frames[shown].description;document.querySelector('#watch-count').textContent=`0${shown+1} / 04`;}}
  const labelSwitch=HOLD+TRANSITION/2;
  const progress=elapsed<labelSwitch?elapsed/labelSwitch:((elapsed-labelSwitch)%CYCLE)/CYCLE;
  fill.style.transform='scaleX('+progress+')';info.progress=progress;info.cycle=CYCLE;info.hold=HOLD;
  pivot.updateMatrixWorld(true);boundsBox.setFromObject(pivot);let maxX=0,maxY=0;for(const x of [boundsBox.min.x,boundsBox.max.x])for(const y of [boundsBox.min.y,boundsBox.max.y])for(const z of [boundsBox.min.z,boundsBox.max.z]){corner.set(x,y,z).project(camera);maxX=Math.max(maxX,Math.abs(corner.x));maxY=Math.max(maxY,Math.abs(corner.y));}info.bounds={maxX,maxY};
  r.render(scene,camera);Object.assign(info,{triangles:r.info.render.triangles,blend:blend.value,elapsed,position:pivot.position.toArray(),rotation:pivot.quaternion.toArray()});
 }frame(performance.now());
}
const nearViewport=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(!entry.isIntersecting)continue;
  const host=entry.target;
  nearViewport.unobserve(host);
  mount(host.dataset.device,host).catch(()=>{
   host.classList.add('fallback');
   host.closest('section,header').querySelector('#motion,#watch-motion').hidden=true;
  });
 }
},{rootMargin:'700px'});
document.querySelectorAll('.device-canvas').forEach(host=>nearViewport.observe(host));
