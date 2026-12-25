const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{}),headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});let checks=0,errors=[],dialogs=[],prompt='Faisal Updated';
 page.on('pageerror',err=>errors.push(err.message));page.on('dialog',async d=>{dialogs.push(d.message());await (d.type()==='prompt'?d.accept(prompt):d.accept());});
 await page.goto('file://'+path.join(__dirname,'browser-harness.html'));
 await page.locator('#mba1160-add input').waitFor();
 await page.locator('#mba1160-add input').fill('Mubarak');await page.locator('#mba1160-add button').click();
 await page.getByText('Player added to Draft.').waitFor();assert.equal((await page.locator('.mba1160-table tbody tr').count()),2);checks++;
 // Duplicate rejected.
 await page.locator('#mba1160-add input').fill('ameen');await page.locator('#mba1160-add button').click();await page.waitForTimeout(80);assert(dialogs.some(s=>s.includes('Duplicate player name')));checks++;
 // Import names only; duplicate Ameen skipped. Selection includes I/J.
 await page.locator('#mba1160-source').selectOption('fifth');await page.locator('#mba1160-import button').click();await page.getByText('2 imported · 1 duplicates skipped.').waitFor();checks++;
 assert.equal(await page.locator('.mba1160-table tbody tr').count(),4);checks++;
 const opts=await page.locator('.mba1160-table select').first().locator('option').allTextContents();assert(opts.includes('I')&&opts.includes('J'));checks++;
 const faisal=page.locator('.mba1160-table tr').filter({hasText:'Faisal'});await faisal.locator('select').selectOption('J');
 await page.locator('[data-mba1160-action=save]').click();await page.getByText('Categories saved successfully.').waitFor();const state=await page.evaluate(()=>getTestState());const pf=Object.values(state.t.mbaLeague.players).find(p=>p.name==='Faisal');assert.equal(pf.pool,'J');assert.equal(state.draft[pf.id],undefined);checks+=2;
 await page.locator('.mba1160-table tr').filter({hasText:'Faisal'}).locator('[data-mba1160-action=edit]').click();await page.getByText('Player name saved.').waitFor();assert.equal((await page.evaluate(()=>getTestState())).t.mbaLeague.players[pf.id].name,'Faisal Updated');checks++;
 await page.screenshot({path:path.join(__dirname,'test-mobile.png'),fullPage:true});
 // HD and PDF produce actual bytes.
 await page.locator('[data-mba1160-share=png]').click();await page.waitForFunction(()=>getTestState().exports.length===1);const png=(await page.evaluate(()=>getTestState())).exports[0];assert.equal(png.type,'image/png');assert(png.size>10000);checks+=2;
 await page.locator('[data-mba1160-share=pdf]').click();await page.waitForFunction(()=>getTestState().exports.length===2);const pdf=(await page.evaluate(()=>getTestState())).exports[1];assert.equal(pdf.type,'application/pdf');assert(pdf.size>10000);checks+=2;
 await page.locator('[data-mba1160-action=clear]').click();await page.getByText('Draft players cleared.').waitFor();assert.equal(Object.keys((await page.evaluate(()=>getTestState())).draft).length,0);assert.equal(await page.locator('.mba1160-table tbody tr').count(),2);checks+=2;
 await page.locator('.mba1160-table tr').filter({hasText:'Faisal Updated'}).locator('[data-mba1160-action=delete]').click();await page.getByText('Player deleted.').waitFor();const final=await page.evaluate(()=>getTestState());assert.equal(final.t.mbaLeague.archived[pf.id].name,'Faisal Updated');assert.equal(final.t.mbaLeague.players[pf.id],undefined);checks+=2;
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));checks++;
 assert.deepEqual(errors,[]);checks++;
 console.log(checks+' browser assertions passed (mocked TEST data, actual UI, PNG/PDF).');await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
