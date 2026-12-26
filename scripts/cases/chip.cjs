// A composition sketch of the poster, not an electrical diagram.
module.exports=function chip(t) {
  const traces=Array.from({length:5},(_,i)=>`
    <path d="M ${90+i*10} ${198+i*8} l 13 -6 21 9 25 -11 24 11"/>
    <circle cx="${90+i*10}" cy="${198+i*8}" r="2.7"/>`).join('');
  const pins=Array.from({length:8},(_,i)=>`<path d="M${329+i*14} ${281-i*6.6}l13 6"/>`).join('');
  const dots=Array.from({length:5},(_,i)=>`<path d="M${192+i*18} ${229-i*8.6}l6 3M${318+i*18} ${185+i*8.6}l6-3"/>`).join('');
  return `<figure class="plant-outline">
    <svg viewBox="0 0 600 390" role="img" aria-label="${t('Композиция плаката в изометрии. Процессор, контакты и прозрачные слои','Isometric poster composition with a processor, contacts and translucent layers')}">
      <defs>
        <linearGradient id="plant-steel" x2="1" y2=".24">
          <stop stop-color="#6c8c9f"/><stop offset=".45" stop-color="#e7f7ff"/><stop offset="1" stop-color="#657895"/>
        </linearGradient>
        <linearGradient id="plant-glass" x2=".95" y2="1">
          <stop stop-color="#71efff" stop-opacity=".05"/><stop offset="1" stop-color="#1292dc" stop-opacity=".46"/>
        </linearGradient>
        <g id="plant-leads" fill="none" stroke="#38b3df" stroke-width="1.5">${traces}</g>
        <g id="plant-contact"><path d="M-10 0v-24h20V0a10 4 0 0 1-20 0" fill="url(#plant-steel)"/>
          <ellipse rx="10" ry="3" cy="-24" fill="#c6e7f6"/><path d="M-10 -12q8 6 20 0" stroke="#2297c7" stroke-width="3" fill="none"/></g>
        <g id="plant-panel"><path d="M150 236 300 166 450 236 300 306Z" fill="url(#plant-glass)" stroke="#55cdee" stroke-width="1.8"/></g>
      </defs>
      <g fill="none" stroke="#318fb8" stroke-opacity=".55" stroke-linejoin="round">
        <path d="M1 216h29l74-32h77l68-31V86M6 228h40l77-36h60l79-36V99M0 316h72l78-34h39l92 43v54M21 334h50l76-35h47l69 34v26M600 222h-28l-99-47h-54l-62-29V69M600 233h-40l-98-47h-52l-66-31V97M600 314h-81l-72-32h-54l-75 38v61M600 336h-71l-67-35h-64l-66 32v27"/>
      </g>
      <use href="#plant-leads"/><use href="#plant-leads" transform="translate(600 0) scale(-1 1)"/>
      <use href="#plant-leads" transform="translate(0 494) scale(1 -1)"/>
      <use href="#plant-leads" transform="translate(600 494) scale(-1)"/>
      <use href="#plant-contact" x="85" y="221"/><use href="#plant-contact" x="110" y="208"/>
      <use href="#plant-contact" x="135" y="195"/><use href="#plant-contact" x="166" y="303"/>
      <use href="#plant-contact" x="196" y="319"/><use href="#plant-contact" x="226" y="333"/>
      <use href="#plant-contact" x="403" y="317"/><use href="#plant-contact" x="431" y="302"/>
      <path d="M128 255 300 174 472 255 300 336Z" fill="#123255" stroke="#17acd6" stroke-width="2"/>
      <path d="M155 236 300 165 445 236v16l-145 70-145-70Z" fill="#162435" stroke="#223f63"/>
      <path d="M155 236 300 165 445 236 300 306Z" fill="url(#plant-steel)"/>
      <path d="M249 236 300 211 351 236 300 261Z" fill="#102241"/>
      <text x="0" y="0" text-anchor="middle" fill="#dbeaf1" font-size="21" font-family="monospace" transform="matrix(.95 -.46 .94 .48 307 240)">CPU</text>
      <g stroke-width="6" stroke="#25364b">${pins}</g>
      <g fill="none" stroke="#38617a" stroke-dasharray="4 5"><path d="M150 236V102M300 166V32M450 236V102"/></g>
      <g class="plant-glass rear"><use href="#plant-panel"/></g>
      <g class="plant-glass front"><use href="#plant-panel"/><g stroke="#74edff" stroke-width="3.3" stroke-linecap="round">${dots}</g></g>
    </svg>
    <figcaption>${t('Схема композиции плаката А4','A4 poster layout study')}</figcaption>
    <label><span>${t('Собрать','Stack')}</span><input aria-label="${t('Расстояние между слоями','Layer spacing')}" type="range" min="0" max="100" value="78" step="1" data-layer-gap><span>${t('Разнести','Separate')}</span></label>
  </figure>`;
};
