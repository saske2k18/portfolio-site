// The films have Russian dialogue. Some players leave every track disabled
// despite the English page's default attribute. Select the translation once
// at mount, without resetting the viewer's choice on subsequent playback.
export function setDefaultCaptions(root) {
  for(const node of root.querySelectorAll('video > track[default]')){
    const movie=node.parentElement;
    if(node.track&&Array.from(movie.textTracks).every(t=>t.mode==='disabled')){
      node.track.mode='showing';
    }
  }
}
