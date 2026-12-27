// Jump while paused, even if a tap arrives before the media metadata.
// Some native decoders report a point ahead of the requested frame until
// the clock settles. Retry only after seeked and let a new gesture win.
const retryDelays=[90,180,360];

export function bindPausedSeek(movie,on,fps=0,frameOffset=.1){
  // A preloaded video may emit timeupdate and ended without ever having
  // played. Its clock must not move the controls off the authored poster.
  let active=false,target=null,retries=0,timer;
  const cancel=()=>{
    clearTimeout(timer);
    target=null;
  };
  const seek=()=>{
    if(target===null||movie.readyState<1)return;
    // Land inside the frame, leaving room for the Windows decoder to
    // advance its clock during a paused seek. Avoid the exact boundary.
    const offset=retries>1 ? .03 : frameOffset;
    const time=fps?(Math.floor(target*fps)+offset)/fps:target;
    movie.currentTime=Math.max(0,Math.min(time,movie.duration-.005));
  };
  const move=time=>{
    active=true;
    movie.pause();
    cancel();
    target=time;
    retries=0;
    if(movie.readyState>=1)seek();
    else if(movie.networkState!==movie.NETWORK_LOADING)movie.load();
  };
  on(movie,'loadedmetadata',seek);
  on(movie,'play',()=>{
    active=true;
    if(!movie.paused)cancel();
  });
  on(movie,'seeking',()=>{active=true});
  on(movie,'error',cancel);
  on(movie,'seeked',()=>{
    if(target===null)return;
    const here=movie.currentTime;
    const aligned=fps?Math.floor(here*fps)===Math.floor(target*fps):Math.abs(here-target)<.04;
    if(!movie.paused||aligned||retries>=retryDelays.length)return cancel();
    clearTimeout(timer);
    timer=setTimeout(()=>{
      if(!movie.isConnected||!movie.paused||movie.seeking)return cancel();
      retries++;
      seek();
    },retryDelays[retries]);
  });
  return {move,cancel,get active(){return active},get target(){return target}};
}
