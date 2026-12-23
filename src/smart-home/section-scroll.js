// Compare captured runs of the same graph without sending commands or embedding the demo.
const choices = [...document.querySelectorAll('.test-choices button')];
function show(button) {
  for (const choice of choices) {
    const active = button === choice;
    choice.setAttribute('aria-pressed', String(active));
    document.getElementById(choice.getAttribute('aria-controls')).hidden = !active;
  }
}
choices.forEach((button,index)=>{
  button.addEventListener('click',()=>show(button));
  button.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
    event.preventDefault();
    const next=choices[(index+(event.key==='ArrowRight'?1:-1)+choices.length)%choices.length];
    next.focus();
    show(next);
  });
});
show(choices[0]);

