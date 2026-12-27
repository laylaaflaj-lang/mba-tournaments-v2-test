import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import * as project from '../client/native-statement.mjs';
const html=readFileSync(new URL('../../v1165-linked-fund-test.html',import.meta.url),'utf8');
function section(a,b){const start=html.indexOf(a),end=html.indexOf(b,start);assert(start>=0&&end>start);return html.slice(start,end)}
const fixture={testOnly:true,tournamentId:'league6',nativeBalance:252300,total:{balance:252300,outstanding:0,sent:250000,received:0,available:2300},entries:[{id:'league6-league-fund-1',direction:'toShuttle',amount:250000,status:'posted',postedAt:1790000000000}]};
const native={cashBalance:2523,paid:15000,expensesPaid:12477,unpaidBills:0,expected:15000,owed:0};
let state=structuredClone(fixture),roles={super:true},reads=0,pdf=null,xlsx=null,downloaded=[],shared=[],texts=[];
const t={id:'league6',name:'MBA League TEST',date:'2026-12-27',mbaLeague:{}};
const canvas=(w,h)=>({width:w,height:h,labels:[],getContext(){return this.ctx},toDataURL:()=>''});
function painter(w,h){const cv=canvas(w,h);const ctx={fillRect(){},strokeRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(s){cv.labels.push(String(s))},measureText(s){return {width:String(s).length*10}}};cv.ctx=ctx;return {canvas:cv,c:ctx,ctx,y:150}}
const authUser={uid:'synthetic-super',getIdToken:async()=>'synthetic-token'};
const sandbox={console,File,Blob,Date,Promise,Map,Set,Number,String,Math,JSON,Error,Array,
 projectModule:project,clientModule:{createFundClient:({token})=>({read:async id=>{assert.equal(await token(),'synthetic-token');assert.equal(id,t.id);reads++;return structuredClone(state)}})},
 MBA_LEAGUE_FUND_TEST_BRIDGE:true,firebaseConfig:{projectId:'mba-tournaments-v2-test'},authUser,active:()=>t,isSuper:()=>roles.super,canFullFinance:()=>true,canPrint:()=>true,canSeePayments:()=>true,mba763Denied:()=>false,mbaV75LiveRequested:()=>false,financeFor:t.id,mba795FinanceLoaded:new Set(['config','overrides','payments','expenses','transfers']),mba784Busy:false,
 financeTotals:()=>native,need:(v,m)=>{if(!v)throw Error(m)},document:{addEventListener(){}},esc:String,money:n=>'₹'+n,dateShow:String,today:()=>t.date,mba372Signed:r=>r.amount,mba372EffectiveExpenses:()=>[{amount:12477,status:'paid',category:'Costs',paidBy:'A'}],receipts:()=>[{amount:15000,receivedBy:'A'}],transfers:()=>[],mba372Committee:()=>['A'],
 mba799HD:painter,mbaV34Page:painter,mbaV34Widths:{portrait:[1191,1684],landscape:[1684,1191]},mbaPrintPaper:()=> 'portrait',
 mba793Text:(ctx,s)=>ctx.fillText(s),mba793Line(){},mba809DrawLogo(){},mbaV34Wrap:(ctx,s)=>[String(s)],
 mbaFileStem:String,mba805Workbook:async rows=>{xlsx=rows;return new Blob(['xlsx'])},mbaDownloadBlob:async()=>{},
 mbaPdfFromCanvases:(pages,orientation)=>{pdf={pages,orientation};return new Blob(['pdf'])},
 mbaCanvasBlob:async()=>new Blob(['png']),mbaV374DownloadFiles:async files=>downloaded=files,
 navigator:{canShare:()=>true,share:async o=>shared=o.files},alert:()=>{}
 };
const context=vm.createContext(sandbox);
const original=[section('function mba804FinanceModel(', 'function mba803FinancePanel('),section('function mba805ExcelRows(', 'function mba805Xml('),section('function mbaV34RasterReport(', 'function mbaV34RasterSection('),section('async function mba793Export(', "document.addEventListener('click',e=>{const b=e.target.closest('[data-mba793-export]')")].join('\n');
const patch=section('/* MBA 11.65 native linked statement:', 'mbaV7InstallNavigation();\nmbaV71AddNavigationShortcuts();')
 .replace("import('./league-fund-integration/client/fund-panel.mjs')","Promise.resolve(clientModule)")
 .replace("import('./league-fund-integration/client/native-statement.mjs')","Promise.resolve(projectModule)");
vm.runInContext(original+'\n'+patch,context);
const btn=format=>({dataset:{mba793Export:'payment-overall',format},disabled:false,closest:()=>({querySelector:()=>({value:'landscape'})})});
await context.mba793Export(btn('pdf'));
assert.equal(reads,1);assert.equal(pdf.orientation,'landscape');assert(pdf.pages.length>=3);
assert(pdf.pages.every(c=>c.width===1684&&c.height===1191));
let labels=pdf.pages.flatMap(c=>c.labels);for(const label of ['NET BALANCE','League Fund IN','League Fund OUT','Net cash after linked transfers','₹23','league6-league-fund-1','Posted'])assert(labels.includes(label),label);
assert.equal(downloaded[0].type,'application/pdf');
await context.mba793Export(btn('xlsx'));assert(xlsx.some(row=>row[0]==='Net cash after linked transfers'&&row[1]===23));assert(xlsx.some(row=>row.includes('league6-league-fund-1')));
await context.mba793Export(btn('sharepdf'));assert.equal(shared[0].type,'application/pdf');
state.entries[0].status='reversed';state.entries[0].reversedAt=state.entries[0].postedAt+1000;state.total={...state.total,sent:0,available:252300};
await context.mba793Export(btn('xlsx'));assert(xlsx.some(row=>row[0]==='Net cash after linked transfers'&&row[1]===2523));assert(xlsx.some(row=>row.some(v=>String(v).startsWith('Reversed '))));
state.nativeBalance=1;const count=downloaded.length;await assert.rejects(context.mba793Export(btn('pdf')),/differ/);assert.equal(downloaded.length,count);
state=structuredClone(fixture);state.entries.push({...state.entries[0]});await assert.rejects(context.mba793Export(btn('pdf')),/duplicated/);
state=structuredClone(fixture);roles.super=false;const prior=reads;await context.mba793Export(btn('pdf'));assert.equal(reads,prior);assert(!pdf.pages.flatMap(c=>c.labels).includes('League Fund IN'));
roles.super=true;context.firebaseConfig.projectId='mba-tournaments-production';await context.mba793Export(btn('pdf'));assert.equal(reads,prior);assert(!pdf.pages.flatMap(c=>c.labels).includes('League Fund IN'));
console.log('PASS native generated app report functions, mocked browser canvas/exports: PDF, Excel, share PDF, exact ₹23, reversal, mismatched/duplicate rejection, non-super and Production guard');

