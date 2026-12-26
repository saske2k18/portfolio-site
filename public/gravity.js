// Draw each profile from the back to the front. The data are a sparse sample
// of the project's greyscale height map. Only the vertical scale is adjustable.
export function bindGravity(root,on) {
  for(const canvas of root.querySelectorAll('[data-terrain]')){
    const context=canvas.getContext('2d');
    const height=canvas.parentElement.querySelector('input');
    const rows=JSON.parse(canvas.dataset.terrain).map(row=>Array.from(row,c=>c.charCodeAt(0)-63));
    const paint=()=>{
      const gain=Number(height.value)/100;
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
    on(height,'input',paint);
    paint();
  }
  for(const button of root.querySelectorAll('[data-align-pair]')){
    on(button,'click',()=>{
      for(const range of button.closest('.orbit-pair').querySelectorAll('[data-frames] input')){
        range.value=button.dataset.alignPair;
        range.dispatchEvent(new Event('input'));
      }
    });
  }
}
