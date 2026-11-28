const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp'),{chromium}=require('playwright'),{build}=require('esbuild');
(async()=>{
 await build({entryPoints:['assets/inhabitants/preview-source.js'],outfile:'assets/inhabitants/preview.js',bundle:true,minify:true,logLevel:'silent'});
 const root='assets/inhabitants',catalog=JSON.parse(fs.readFileSync(`${root}/catalog.json`));assert.equal(catalog.regions.length,11);let frames=0,clipped=0;const ids=new Set();
 for(const r of catalog.regions){assert.equal(r.inhabitants.length,7);for(const p of r.inhabitants){assert.ok(!ids.has(p.id));ids.add(p.id);assert.equal(p.frames.length,16);assert.equal(Object.keys(p.clips).length,8);assert.ok(p.uniqueFrames>=10);const{data,info}=await sharp(`${root}/${p.atlas}`).ensureAlpha().raw().toBuffer({resolveWithObject:true});assert.equal(info.width,384);assert.equal(info.height,512);
  for(const f of p.frames){let opaque=0,bottom=-1,edge=0;for(let y=0;y<128;y++)for(let x=0;x<96;x++)if(data[((f.y+y)*info.width+f.x+x)*4+3]>=128){opaque++;bottom=Math.max(bottom,y);if(!x||!y||x===95||y===127)edge++;}assert.ok(opaque>400,`${p.id}/${f.index} empty`);assert.equal(bottom,119,`${p.id}/${f.index} foot anchor`);assert.equal(edge,0,`${p.id}/${f.index} clipped atlas`);if(f.sourceEdgePixels)clipped++;frames++;}
 }}assert.equal(ids.size,77);assert.equal(frames,1232);
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
  const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('file:///'+process.cwd().replaceAll('\\','/')+'/assets/inhabitants/preview.html');fs.mkdirSync('output/inhabitants',{recursive:true});
  for(const r of catalog.regions){await page.selectOption('#region',r.id);await page.waitForFunction(id=>window.INHABITANT_PREVIEW?.ready&&INHABITANT_PREVIEW.region===id,r.id);assert.equal(await page.locator('.card').count(),7);
   const before=await page.evaluate(()=>INHABITANT_PREVIEW.residents.map(p=>({x:p.movement.x,y:p.movement.y})));await page.waitForTimeout(350);const moved=await page.evaluate(before=>INHABITANT_PREVIEW.residents.some((p,i)=>Math.hypot(p.movement.x-before[i].x,p.movement.y-before[i].y)>0),before);assert.equal(moved,true,r.id);
   for(const direction of ['south','west','north','east'])await page.click(`[data-dir="${direction}"]`);await page.selectOption('#state','idle');await page.screenshot({path:`output/inhabitants/${r.id}.png`,fullPage:true});await page.selectOption('#state','walk');
  }
  await page.click('#pause');const frozen=await page.evaluate(()=>INHABITANT_PREVIEW.residents.map(p=>[p.movement.x,p.movement.y,p.movement.atlasFrame]));await page.waitForTimeout(200);assert.deepEqual(await page.evaluate(()=>INHABITANT_PREVIEW.residents.map(p=>[p.movement.x,p.movement.y,p.movement.atlasFrame])),frozen);assert.deepEqual(errors,[]);
  await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);await page.screenshot({path:'output/inhabitants/mobile.png',fullPage:true});
  console.log(JSON.stringify({regions:11,inhabitants:ids.size,frames,clips:ids.size*8,atlasClipping:0,sourceEdgeFrames:clipped,browserErrors:errors}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
