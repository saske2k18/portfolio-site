const fs = require('fs');
const path = require('path');
const { chromium } = require('C:/Users/shche/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const express = require('express');
const root = path.resolve(__dirname, '..');
(async () => {
  const app = express();
  app.get('/', (_,res) => res.send('<!doctype html><title>Motion inspection</title>'));
  app.use(express.static(path.join(root, 'uploads/social-motion')));
  const server = app.listen(3011, '127.0.0.1');
  const browser = await chromium.launch({channel:'chrome', headless:true});
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:3011');
  const result = [];
  for (const file of fs.readdirSync(path.join(root, 'uploads/social-motion')).filter(f => f.endsWith('.mp4'))) {
    const data = await page.evaluate(async file => {
      const v = document.createElement('video');
      v.muted = true; v.src = '/' + file;
      await new Promise((resolve,reject) => { v.onloadeddata = resolve; v.onerror = () => reject(new Error('Cannot decode ' + file)); });
      v.currentTime = Math.min(v.duration * .65, v.duration - .1);
      await new Promise(resolve => { v.onseeked = resolve; });
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(v.videoWidth, 1600); canvas.height = Math.round(canvas.width * v.videoHeight/v.videoWidth);
      canvas.getContext('2d').drawImage(v,0,0,canvas.width,canvas.height);
      return {width:v.videoWidth,height:v.videoHeight,duration:v.duration,poster:canvas.toDataURL('image/jpeg',.9).split(',')[1]};
    }, file);
    fs.writeFileSync(path.join(root, 'uploads/social-motion', file.replace('.mp4','.jpg')),Buffer.from(data.poster,'base64'));
    delete data.poster; result.push({slug:file.replace('.mp4',''),...data});
  }
  fs.writeFileSync(path.join(root,'database/social-motion-metadata.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify(result));
  await browser.close(); server.close();
})().catch(e=>{ console.error(e);process.exit(1); });
