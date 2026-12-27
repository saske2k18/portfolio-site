const {review, enlarge, pictures, cue, expect} = require('./case-review.cjs');

review('eco-motion','Two waste streams, four film chapters, both subtitles and transcript',async({root,page,prefix})=>{
  const film=root.locator('.recycle-film');
  const tracks=film.locator('track');
  await expect(tracks).toHaveCount(2);
  for (const tag of await tracks.all()) {
    const response=await page.request.get(await tag.getAttribute('src'));
    expect(await response.text()).toContain('WEBVTT');
  }
  if(prefix)await expect(film.locator('track[default]')).toHaveAttribute('srclang','en');
  for(const i of [3,0,1,2]) await cue(film,i);
  await expect(root.locator('.recycle-route')).toHaveCount(2);
  const picturesOfBins=await pictures(root,'.recycle-route [data-zoom]',6);
  await enlarge(page,picturesOfBins.last());
  const transcript=root.locator('.recycle-voice');
  await expect(transcript.locator('h2')).toBeVisible();
  const sketches=await pictures(root,'.recycle-sketch [data-zoom]',3);
  await enlarge(page,sketches.first());
  await expect(transcript.locator('p:visible')).toHaveCount(5);
  const captions=require('../database/eco-captions.json');
  const expected=captions.map(c=>prefix?c.en:c.text).join(' ').replace(/\s+/g,' ');
  const actual=(await transcript.locator('p').allTextContents()).join(' ').replace(/\s+/g,' ');
  expect(actual).toBe(expected);
});
