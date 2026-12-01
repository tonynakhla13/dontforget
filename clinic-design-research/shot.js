const { chromium } = require('playwright');
const list = require(process.argv[2]);
(async()=>{
 const b = await chromium.launch();
 const ctx = await b.newContext({viewport:{width:1440,height:900},userAgent:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'});
 for (const [id,url] of list){
  const p = await ctx.newPage();
  try{
   const r = await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
   await p.waitForTimeout(3500);
   for (const t of ['Accept All','Accept all','Accept','ACCEPT ALL','Allow all','I Accept','Agree','Got it','OK','موافق','قبول']){
     const btn = p.getByRole('button',{name:t,exact:true}).first();
     if (await btn.isVisible().catch(()=>false)){ await btn.click().catch(()=>{}); await p.waitForTimeout(800); break; }
   }
   // scroll to trigger lazy images
   const h = await p.evaluate(()=>document.body.scrollHeight);
   for (let y=0;y<Math.min(h,4000);y+=600){ await p.evaluate(y=>scrollTo(0,y),y); await p.waitForTimeout(350);}
   await p.evaluate(()=>scrollTo(0,0)); await p.waitForTimeout(1200);
   const H = Math.min(await p.evaluate(()=>document.body.scrollHeight), 2800);
   await p.screenshot({path:`shots/${id}.jpg`,type:'jpeg',quality:80,clip:{x:0,y:0,width:1440,height:Math.max(H,900)},fullPage:true});
   console.log(id, r&&r.status(), p.url(), '|', (await p.title()).slice(0,70));
  }catch(e){console.log(id,'ERR',e.message.split('\n')[0]);}
  await p.close();
 }
 await b.close();
})();
