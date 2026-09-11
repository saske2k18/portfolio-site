const {spawnSync}=require('child_process');
const projects=require('../public/data/projects.json');
const fs=require('fs');
const origin=process.env.AUDIT_ORIGIN||'http://127.0.0.1:3000';
const results=[];
for(const [name,route] of [['home','/'],...projects.map(p=>[p.id,`/projects/${p.id}/`])]){
 const file=`lighthouse-${name}.json`;
 const run=spawnSync(process.execPath,['scripts/measure-lighthouse.cjs',origin+route,file],{stdio:'inherit'});
 if(run.status!==0)process.exit(run.status||1);
 const report=JSON.parse(fs.readFileSync('artifacts/'+file,'utf8'));
 const row={route,scores:Object.fromEntries(Object.entries(report.categories).map(([k,v])=>[k,v.score])),LCP:report.audits['largest-contentful-paint'].numericValue,CLS:report.audits['cumulative-layout-shift'].numericValue,TBT:report.audits['total-blocking-time'].numericValue};results.push(row);
}
fs.writeFileSync('artifacts/lighthouse-pages.json',JSON.stringify(results,null,2));
if(results.some(r=>r.scores.performance<.9||r.scores.accessibility<1||r.scores.seo<1||r.scores['best-practices']<1||r.LCP>2500||r.CLS>.1||r.TBT>200))process.exitCode=1;
