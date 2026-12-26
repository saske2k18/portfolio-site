// Diagrams for the storyboard controls, drawn to match the proportions of the film.
function bins(sorted) {
  function wheeled(x,paint) {
    return `<g transform="translate(${x} 34)">
      <path d="M2 6h27l-2 42H5Z" fill="${paint}"/>
      <path d="M2 7h27l-1 35-6 6 1-37H3Z" fill="#132f40" opacity=".14"/>
      <path d="M1 2h28l2 5H0Z" fill="${paint}"/>
      <path d="M7 2V0h13v2" fill="#294557"/>
      <circle cx="7" cy="48" r="3" fill="#294557"/>
      <circle cx="25" cy="48" r="3" fill="#294557"/>
      <path d="m10 30 3-5m1-2 2-3 3 6m1 2 2 3H11" stroke="#fff" stroke-width="2" fill="none"/>
    </g>`;
  }
  return `<svg aria-hidden="true" focusable="false" width="116" height="90" viewBox="0 0 116 90">
    <g class="eco-bottle">
      <g transform="rotate(18 58 16)">
        <path d="M55 2h6v6l4 4v16H51V12l4-4Z" fill="#e1fcff" stroke="#24485b" stroke-width="1.5"/>
        <path d="M54 1h8v4h-8Z" fill="#263741"/>
        <path d="M52 15h12v8H52Z" fill="#3889ad"/>
        <path d="M54 16v6" stroke="#8bd9e4"/>
      </g>
    </g>
    <path d="M4 86h108" stroke="#517880" opacity=".45" stroke-width="2"/>
    ${sorted ? wheeled(9,'#b52e54')+wheeled(43,'#e89051')+wheeled(77,'#357eaa') : `<g>
      <path fill="#f3fbfc" d="M35 37h46l-4 47H39Z"/>
      <path fill="#5a7a84" d="M35 37h46v4H35Zm7 7h4l2 37h-4Zm9 0h4l1 37h-4Zm10 0h4l-1 37h-4Zm9 0h4l-2 37h-4Z"/>
      <path fill="#b9ced3" d="M33 35h50v4H33Z"/>
      <path fill="#5a7a84" d="m83 38 29 32-4 4-28-34Zm16 11 6 6-3 2-6-6Z"/>
    </g>`}
  </svg>`;
}

function skyline(){
  const columns=[[0,120,54],[45,62,34],[77,97,65],[137,136,36],[170,75,31],[198,109,55],[246,47,51],[291,74,60]];
  return `<svg aria-hidden="true" viewBox="0 0 350 280" class="eco-city" preserveAspectRatio="xMaxYMax meet">
    ${columns.map(([x,h,w],i)=>`<g transform="translate(${x} ${264-h*1.6})">
      <path fill="${i%2?'#deefef':'#c8dfe3'}" d="M0 0h${w}v${h*1.6}H0Z"/>
      ${Array.from({length:Math.floor(h/10)},(_,j)=>`<path stroke="#eff9f7" stroke-width="5" stroke-dasharray="6 4" d="M5 ${j*15+11}h${w-10}"/>`).join('')}
    </g>`).join('')}
    <path d="M0 263h350v18H0Z" fill="#8fc2ba"/>
    <path d="M8 239c24-13 34-32 58-19 18-34 46-31 86 8 56 10 82 22 107-1 20-25 43-12 55 6 13-7 25-6 36 2v30H8Z" fill="#accec1"/>
    ${[[31,1.3],[65,.8],[220,1.7],[307,1.1]].map(([x,s])=>`<g transform="translate(${x} 262) scale(${s})">
      <path fill="#76a785" d="M1-16c-19 2-23-20-17-33 10-25 9-35 22-33 16 4 22 46 12 57-3 6-7 9-17 9Z"/>
      <path stroke="#365960" stroke-width="2.4" d="M2 1v-60m0 22-11-12m11 5 9-9"/>
    </g>`).join('')}
  </svg>`;
}
module.exports={bins,skyline};
