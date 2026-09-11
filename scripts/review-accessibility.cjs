const { chromium } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const fs = require('fs');
const projects = require('../public/data/projects.json');
async function main(){
 const browser = await chromium.launch({channel:'chrome',headless:true});
 const results=[];
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
  const page=await context.newPage();
  for(const p of projects){
   await page.goto('http://127.0.0.1:3000/#project/'+p.id);
   await page.locator('.case-ending').waitFor();
   const result=await new AxeBuilder({page}).analyze();
   const violations=result.violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,html:n.html,summary:n.failureSummary}))}));
   results.push({id:p.id,violations});
   console.log(p.id,violations.map(v=>`${v.id}:${v.nodes.length}`).join(', ')||'PASS');
  }
 }finally{await browser.close();}
 fs.writeFileSync('artifacts/accessibility-review.json',JSON.stringify(results,null,2));
 if(results.some(r=>r.violations.length))process.exitCode=1;
}
main().catch(e=>{console.error(e);process.exitCode=1});
