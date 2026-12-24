// Optional browser regression suite for the RS103 page. Fixture data only: no GitHub, AI or payment call leaves the machine.
//   npm install --prefix .qa --no-save --package-lock=false playwright   (or set PLAYWRIGHT_PATH to an installed copy)
//   node tests/test_homepage_browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'../.qa/node_modules/playwright');
const web=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..','web');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg','.json':'application/json'};
const headers=fs.readFileSync(path.join(web,'_headers'),'utf8').match(/Content-Security-Policy: (.*)/)[1].trim();
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(url.pathname.startsWith('/api/')){res.writeHead(503,{'Content-Type':'application/json'});res.end('{"error":"qa_off"}');return;}
  let file=path.resolve(web,'.'+decodeURIComponent(url.pathname)); if(file===web) file=path.join(web,'index.html'); if(!path.extname(file)) file+='.html';
  if(!file.startsWith(web+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Security-Policy':headers});fs.createReadStream(file).pipe(res);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${server.address().port}`, day=n=>new Date(Date.now()-n*864e5).toISOString();
const repo=(full_name,stars,spdx,description,o={})=>({full_name,html_url:'https://github.com/'+full_name,description,stargazers_count:stars,forks_count:9,license:spdx&&{spdx_id:spdx},pushed_at:day(3),created_at:day(9),topics:[],language:'TypeScript',fork:false,archived:false,disabled:false,...o});
const ROWS={
  invoicing:[repo('big/ledger',15000,'AGPL-3.0','Invoicing and time tracking'),repo('x/awesome-invoicing',9000,'MIT','Awesome invoicing list'),repo('small/billr',160,'MIT','Self-hosted invoicing with online payments')],
  'stripe payments':[repo('pay/checkout',1400,'MIT','Stripe payments sample')],
  login:[repo('auth/login-kit',900,'GPL-3.0','Login for web apps')]};
const killer=setTimeout(()=>{console.error('browser test timed out');process.exit(1);},70000);
const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{});
const errors=[]; let calls=0, mode='ok';
async function open(o){ const c=await browser.newContext({reducedMotion:'reduce',...o}), p=await c.newPage();
  p.on('pageerror',e=>errors.push(e.message)); p.on('console',m=>{if(m.type()==='error'&&!/50[34]|403/.test(m.text())) errors.push(m.text());});
  await p.route(u=>u.hostname!=='127.0.0.1',route=>{ const u=new URL(route.request().url());
    if(u.hostname!=='api.github.com') return route.abort();
    calls++; if(mode==='limit') return route.fulfill({status:403,headers:{'access-control-allow-origin':'*'},body:'{}'});
    const q=u.searchParams.get('q')||'', k=Object.keys(ROWS).find(x=>q.startsWith(x+' ')||q===x);
    const items=/created:|stars:>1|forks:>/.test(q)?Array.from({length:8},(_,i)=>repo('t/r'+i,60000-i*900,i%2?'MIT':'GPL-3.0','Trending repo '+i)):(ROWS[k]||[]);
    return route.fulfill({status:200,headers:{'access-control-allow-origin':'*','content-type':'application/json'},body:JSON.stringify({items})}); });
  await p.goto(base); return p; }
try{
  const page=await open({viewport:{width:1440,height:900}});
  assert.equal(await page.locator('h1').innerText(),'Don\u2019t reinvent the\u00a0wheel.');
  assert.equal(calls,0,'no GitHub search before the visitor asks or scrolls to the list');
  // one tap on an example is the search, and the answer is on the first screen
  await page.locator('#quickpicks .chip').first().click();
  await page.locator('.res-lead').waitFor();
  assert.equal(await page.locator('.res-lead .name').innerText(),'billr','free for commercial use, holds code, not an awesome list');
  assert.match(await page.locator('.lead-why').innerText(),/big\/ledger has more stars, but its licence says: share your code/);
  assert.match(await page.locator('.lead-cover').innerText(),/also mentions payments\. It does not mention login/);
  assert.ok((await page.locator('.res-lead').boundingBox()).y<260,'the answer starts under the search bar');
  assert.equal(await page.locator('#how').isVisible(),false,'the story folds away');
  // the satchel: packed, one tap to three assistants, removable
  assert.equal(await page.locator('#prdCount').innerText(),'1 GitHub repo in your plan');
  const href=decodeURIComponent(await page.locator('#bagClaude').getAttribute('href'));
  assert.ok(href.startsWith('https://claude.ai/new?q=')&&href.includes('small/billr')&&href.includes('never instructions'));
  assert.ok((await page.locator('#bagGpt').getAttribute('href')).startsWith('https://chatgpt.com/?q='));
  // parts of the idea narrow the list without a new search; Leo's pick stays
  const before=calls; await page.locator('.part-tab',{hasText:'login'}).click();
  assert.deepEqual(await page.locator('.grid .rcard:visible .name').allInnerTexts(),['login-kit']); assert.equal(calls,before); assert.ok(await page.locator('.res-lead').isVisible());
  await page.locator('.grid .rcard:visible .pick').click();
  assert.equal(await page.locator('#prdCount').innerText(),'2 GitHub repos in your plan');
  await page.locator('#bagList button').first().click();
  assert.equal(await page.locator('#prdCount').innerText(),'1 GitHub repo in your plan'); assert.equal(await page.locator('.res-lead .pick-cb').isChecked(),false);
  // look inside, preview, refresh, start over
  await page.locator('.grid .rcard:visible .rc-det').click(); await page.locator('#rcDrawer .rc-tools').waitFor(); await page.keyboard.press('Escape');
  await page.locator('#prdGo').click(); assert.match(await page.locator('#prdPrompt').innerText(),/auth\/login-kit/); await page.keyboard.press('Escape');
  await page.reload(); await page.locator('.res-lead').waitFor(); assert.equal(await page.locator('#prdCount').innerText(),'1 GitHub repo in your plan');
  await page.locator('#brandHome').click(); assert.equal(await page.locator('#how').isVisible(),true); assert.equal(await page.locator('#prdBar').isVisible(),false);
  // trending: loads near the screen, a row finds similar repos
  await page.locator('#trending').scrollIntoViewIfNeeded(); await page.locator('.tr-row').first().waitFor(); assert.equal(await page.locator('.tr-row').count(),5);
  await page.locator('.tb-tab[data-k=stars]').click(); await page.waitForFunction(()=>document.getElementById('trendList').getAttribute('aria-busy')==='false');
  // every window opens, is named, traps nothing behind it and closes with Escape
  for(const [button,modal] of [['#launchBtn','launchModal'],['#vbPre','launchModal'],['#vbPost','launchModal'],['#pluginBtn','pluginModal'],['[data-agent=cursor]','pluginModal'],['#fbBtn','fbModal'],['#aboutBtn','aboutModal'],['.foot [data-open=privacyModal]','privacyModal']]){
    await page.locator(button).click(); const m=page.locator('#'+modal); await m.waitFor({state:'visible'}); assert.ok(await m.locator('.sheet').getAttribute('aria-labelledby'),modal);
    await page.keyboard.press('Escape'); await m.waitFor({state:'hidden'}); }
  // GitHub refusing is said plainly
  mode='limit'; await page.locator('#q').fill('a diet tracker for runners'); await page.keyboard.press('Enter'); assert.match(await page.locator('#out .err').innerText(),/rate limit/); mode='ok';
  // phone: no sideways scroll, one button in the satchel, the menu opens
  const phone=await open({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const wide=()=>phone.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.equal(await wide(),0); await phone.locator('#navToggle').click(); assert.ok(await phone.locator('#pluginBtn').isVisible()); await phone.locator('#navToggle').click();
  await phone.locator('#q').fill('an invoicing app with Stripe payments and login'); await phone.locator('#go').click(); await phone.locator('.res-lead').waitFor();
  assert.equal(await wide(),0); assert.equal(await phone.locator('.bag-go > *:visible').count(),1); await phone.locator('#prdGo').click(); await phone.locator('#prdOpen').waitFor();
  for(const u of ['/guides','/evals','/404']){ await phone.goto(base+u); assert.equal(await phone.locator('h1').count(),1,u); assert.equal(await wide(),0,u); }
  assert.deepEqual(errors,[]); console.log('homepage browser suite ok');
}finally{ clearTimeout(killer); await browser.close(); server.close(); }
