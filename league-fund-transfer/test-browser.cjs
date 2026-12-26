const {chromium}=require('playwright'), http=require('http'), fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const server=http.createServer((req,res)=>{const n=req.url.split('?')[0];const p=path.join(__dirname,n==='/'?'preview.html':n); if(!['preview.html','transfer-core.mjs'].includes(path.basename(p))){res.writeHead(404);return res.end()}res.setHeader('Content-Type',p.endsWith('.mjs')?'application/javascript':'text/html; charset=utf-8'); fs.createReadStream(p).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:870,height:900},deviceScaleFactor:2}); const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.getByText('Available',{exact:true}).waitFor();
 await page.getByRole('textbox',{name:'Transfer amount',exact:true}).fill('2000');await page.locator('#tournament').getByRole('button',{name:'Save',exact:true}).click();
 await page.getByRole('textbox',{name:'Transfer amount',exact:true}).fill('2523');await page.locator('#tournament').getByRole('combobox',{name:'Round to'}).selectOption('10000');await page.locator('#tournament').getByRole('button',{name:'Round down'}).click();
 assert.match(await page.locator('#tournament').innerText(),/Retained ₹23/);
 await page.screenshot({path:path.join(__dirname,'preview-before.jpg'),type:'jpeg',quality:92,fullPage:true});
 await page.getByRole('button',{name:'Close Finance',exact:true}).click();await page.getByRole('button',{name:'Confirm',exact:true}).click();
 await page.getByRole('button',{name:'Transfer',exact:true}).click();await page.getByRole('button',{name:'Confirm',exact:true}).click();
 assert.match(await page.locator('#shuttle').innerText(),/\+₹2,500/);
 await page.screenshot({path:path.join(__dirname,'preview-posted.jpg'),type:'jpeg',quality:92,fullPage:true});
 await page.locator('#shuttle').getByRole('button',{name:'Reverse transfer'}).click();await page.locator('#reason').fill('Test reversal');await page.getByRole('button',{name:'Confirm',exact:true}).click();
 assert.match(await page.locator('#shuttle').innerText(),/No active League Fund income/);
 await page.getByRole('button',{name:'Reopen Finance'}).click();await page.getByRole('button',{name:'OFF',exact:true}).click();await page.getByRole('textbox',{name:'Transfer amount',exact:true}).fill('2500');
 await page.getByRole('button',{name:'Close Finance',exact:true}).click();await page.getByRole('button',{name:'Confirm',exact:true}).click();assert.match(await page.locator('#shuttle').innerText(),/\+₹2,500/);
 await page.setViewportSize({width:360,height:800});await page.screenshot({path:path.join(__dirname,'preview-mobile.jpg'),type:'jpeg',quality:92,fullPage:true});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),360);assert.deepEqual(errors,[]);
 console.log('PASS browser: manual transfer, both views, Shuttle reversal, automatic transfer, 360 px layout, no JS errors');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)})
