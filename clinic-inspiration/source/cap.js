const { chromium } = require('playwright');
const fs=require('fs');
const list = JSON.parse(fs.readFileSync(process.argv[2]));
(async()=>{
 const b = await chromium.launch();
 const out={};
 for (const [id,url] of list){
  const ctx = await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2,userAgent:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'});
  const p = await ctx.newPage(); const blocked=new Set();
  p.on('requestfailed',r=>{try{blocked.add(new URL(r.url()).host)}catch{}});
  try{
   const r=await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000});
   await p.waitForTimeout(5000);
   for (const t of ['Accept All','Accept all','Accept','Allow all','Allow All','I Accept','Agree','Got it','OK','Accept Cookies','Accept cookies']){
     const btn=p.getByRole('button',{name:t,exact:true}).first();
     if(await btn.isVisible().catch(()=>false)){await btn.click().catch(()=>{});await p.waitForTimeout(700);break;}
   }
   await p.keyboard.press('Escape').catch(()=>{});
   const H=await p.evaluate(()=>document.documentElement.scrollHeight);
   for(let y=0;y<Math.min(H,7000);y+=500){await p.evaluate(y=>scrollTo(0,y),y);await p.waitForTimeout(300);}
   await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(2000);
   await p.screenshot({path:`hero/${id}.jpg`,type:'jpeg',quality:85});
   const fh=Math.min(await p.evaluate(()=>document.documentElement.scrollHeight),5400);
   await p.screenshot({path:`full/${id}.jpg`,type:'jpeg',quality:75,fullPage:true,clip:{x:0,y:0,width:1440,height:Math.max(fh,900)}});
   const imgs=await p.$$eval('img',is=>is.map(i=>({src:i.currentSrc||i.src,w:i.naturalWidth,h:i.naturalHeight})).filter(i=>i.w>=700&&i.h>=450));
   out[id]={status:r&&r.status(),url:p.url(),title:await p.title(),imgs:[...new Map(imgs.map(i=>[i.src,i])).values()].slice(0,25),blocked:[...blocked]};
   console.log(id,out[id].status,out[id].url,'imgs',out[id].imgs.length,'blocked',out[id].blocked.join(','));
  }catch(e){console.log(id,'ERR',e.message.split('\n')[0]);out[id]={err:true,blocked:[...blocked]};}
  await ctx.close();
 }
 fs.writeFileSync('meta.json',JSON.stringify(out,null,1));
 await b.close();
})();
