// Draw profiles sampled from the original terrain as the image enters the page.
export function bindGravity(root,on){
  for(const canvas of root.querySelectorAll('[data-terrain]')){
    const context=canvas.getContext('2d');
    if(!context)continue;
    const rows=JSON.parse(canvas.dataset.terrain).map(row=>Array.from(row,c=>c.charCodeAt(0)-63));
    const paint=gain=>{
      context.clearRect(0,0,canvas.width,canvas.height);
      context.lineJoin='round';
      context.lineWidth=1.65;
      context.fillStyle='#070816';
      for(const [z,samples] of rows.entries()){
        const depth=z/(rows.length-1);
        const y=159+335*depth;
        const x=232-222*depth;
        context.beginPath();
        for(const [j,value] of samples.entries()){
          const pointX=x+668*j/(samples.length-1);
          const pointY=y-gain*2.35*value;
          if(j===0)context.moveTo(pointX,pointY);
          else context.lineTo(pointX,pointY);
        }
        context.strokeStyle='hsl('+(310-depth*134)+' 87% '+(73+depth*5)+'%)';
        context.stroke();
        context.lineTo(x+668,canvas.height);
        context.lineTo(x,canvas.height);
        context.fill();
      }
    };
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    paint(.8);
    if(reduced.matches||!('IntersectionObserver' in window))continue;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      observer.disconnect();
      const start=performance.now();
      const rise=time=>{
        if(!canvas.isConnected)return;
        const phase=reduced.matches?1:Math.max(0,Math.min(1,(time-start)/1100));
        paint(.8*(1-Math.pow(1-phase,3)));
        if(phase<1)requestAnimationFrame(rise);
      };
      requestAnimationFrame(rise);
    },{threshold:.18});
    observer.observe(canvas);
    on(root,'case:dispose',()=>observer.disconnect());
  }
}
