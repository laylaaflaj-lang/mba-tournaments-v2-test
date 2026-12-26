import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {randomUUID} from 'node:crypto';
import {createBridge,createHttpServer} from './bridge.mjs';
import {createFundClient,parseAmount} from '../client/fund-panel.mjs';
const folder=await mkdtemp(join(tmpdir(),'mba-fund-'));
const native={testOnly:true,tournaments:{league6:{name:'MBA 6th League',ledger:{payments:{p:{amount:15000}},expenses:{a:{amount:12477,status:'paid'},b:{amount:100,status:'due'},c:{amount:0,status:'paid',settledDueId:'b',reversalOf:'d'},d:{amount:0,status:'paid',settledDueId:'b'},e:{amount:100,status:'due',reversalOf:'b'}}}},league7:{name:'MBA 7th League',ledger:{payments:{p:{amount:1000}},expenses:{}}}},shuttle:{book:{cash:500000},items:{a:{a:0}}}};
const identities=[{app:'tournaments',actor:'test-t',token:randomUUID(),superAdmin:true},{app:'shuttle',actor:'test-s',token:randomUUID(),superAdmin:true},{app:'shuttle',actor:'viewer',token:randomUUID(),superAdmin:false}];
const cfg={path:join(folder,'bridge.json'),native,identities};
let server,base;
async function launch(){server=createHttpServer(await createBridge(cfg));await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port}
async function request(app,command,id='league6',who=identities.find(x=>x.app===app)){
 const r=await fetch(base+'/api/league-funds/'+id,{method:command?'POST':'GET',headers:{'x-mba-app':app,authorization:'Bearer '+who.token,'content-type':'application/json'},...(command?{body:JSON.stringify({requestId:randomUUID(),...command})}:{})});
 return {status:r.status,data:await r.json()}
}
try{
 await launch();
 const clientT=createFundClient({app:'tournaments',token:async()=>identities[0].token,fetcher:(url,opts)=>fetch(base+url,opts)});
 const clientS=createFundClient({app:'shuttle',token:async()=>identities[1].token,fetcher:(url,opts)=>fetch(base+url,opts)});
 assert.equal((await clientS.list()).tournaments.length,2);
 assert.equal((await clientT.read('league6')).total.available,252300);
 assert.equal(parseAmount('2523.01'),252301);
 assert.throws(()=>parseAmount('2523.001'),/valid amount/);
 assert.equal((await request('tournaments',null,'__proto__')).status,404);
 let x=await request('tournaments');assert.equal(x.data.total.available,252300);
 assert.equal((await request('shuttle',null,'league6',identities[2])).status,403);
 assert.equal((await request('tournaments',{action:'saveDraft',amount:252301})).status,400);
 assert.equal((await clientT.command('league6',{action:'saveDraft',amount:230000})).draft.amount,230000);
 x=await request('tournaments',{action:'saveDraft',amount:252300});assert.equal(x.data.draft.amount,252300);
 x=await request('tournaments',{action:'roundDraft',amount:252300,step:10000});assert.equal(x.data.draft.amount,250000);
 await request('tournaments',{action:'close'});
 const same={action:'send',requestId:'transfer-1'};
 await Promise.all([request('tournaments',same),request('tournaments',same)]);
 x=await request('tournaments');assert.equal(x.data.total.available,2300);assert.equal(x.data.entries.length,1);
 const incoming=x.data.entries[0].id;
 assert.equal((await clientS.read('league6')).total.shuttleBalance,750000);x=await request('shuttle');assert.equal(x.data.total.shuttleBalance,750000);assert.equal(x.data.entries[0].amount,250000);
 assert.equal((await request('shuttle',{action:'saveDraft',amount:800000},'league7')).status,400);
 await request('shuttle',{action:'saveDraft',amount:50000},'league7');
 // Cross-tournament debit lowers shared Shuttle cash, not just the selected league.
 await request('shuttle',{action:'sendOut',requestId:'return-1'},'league7');
 x=await request('shuttle');assert.equal(x.data.total.shuttleBalance,700000);
 x=await request('tournaments',null,'league7');assert.equal(x.data.total.available,150000);
 const outgoing=x.data.entries[0].id;
 await request('tournaments',{action:'reverse',id:outgoing,reason:'TEST adjustment'},'league7');
 await request('shuttle',{action:'reverse',id:incoming,reason:'TEST correction'});
 x=await request('tournaments');assert.equal(x.data.total.available,252300);assert.equal(x.data.entries[0].status,'reversed');
 // A lost HTTP response followed by reuse of the original request ID must not repost.
 await request('tournaments',same);assert.equal((await request('tournaments')).data.entries.length,1);
 await new Promise(r=>server.close(r));await launch();
 x=await request('shuttle');assert.equal(x.data.entries[0].status,'reversed');assert.equal(x.data.total.shuttleBalance,500000);
 console.log('PASS: 2 independently authenticated app sessions, actual schema adapters, persistent cross-app IN/OUT, ₹23 retention, authorization, shared cash guard, concurrency, idempotent retries and restart recovery');
}finally{if(server?.listening)await new Promise(r=>server.close(r));await rm(folder,{recursive:true,force:true})}
