const base=require('./playwright.config.cjs');
module.exports={...base,testDir:'./visual-tests',reporter:'line',outputDir:'./artifacts/visual-results',
 snapshotPathTemplate:'{testDir}/baselines/{platform}/{arg}{ext}',
 use:{...base.use,baseURL:'http://127.0.0.1:3001',locale:'ru-RU',trace:'off',video:'off',screenshot:'off'},
 webServer:{...base.webServer,command:'node server.js',env:{PORT:'3001'},url:'http://127.0.0.1:3001',reuseExistingServer:true},
 expect:{toHaveScreenshot:{maxDiffPixelRatio:0.005,animations:'disabled'}}};
