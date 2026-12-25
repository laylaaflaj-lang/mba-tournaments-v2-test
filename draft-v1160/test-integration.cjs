const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={console,Date,Map,Set,Promise,alert:()=>{},confirm:()=>true,prompt:()=>null,document:{addEventListener(){}},crypto:require('node:crypto').webcrypto};
vm.createContext(ctx);
const mock=`
const deep=x=>JSON.parse(JSON.stringify(x)),need=(v,m)=>{if(!v)throw Error(m)};
const canon=v=>v==null?null:typeof v!=='object'?v:Object.keys(v).length?Object.fromEntries(Object.keys(v).sort().filter(k=>v[k]!=null).map(k=>[k,canon(v[k])])):null;
const mba761Canonical=canon,authUser={uid:'super'},authGeneration=1,db={},page='registration',remoteReady=true,readError=false,writePending=false;
const t={id:'six',name:'6th MBA League',mbaLeague:{version:1,combos:{AB:'AB',IJ:'IJ'},players:{x:{id:'x',name:'Ameen',pool:'A'}},locked:{}},categories:[],teams:[],fixtures:[],results:{}};
const store={tournaments:[t]},active=()=>t,isSuper=()=>true,mba776Admin=()=>true,mba862Completed=()=>false,mbaV75LiveRequested=()=>false,mba763Denied=()=>false;
const mba776Keys=x=>Object.values(x.mbaLeague.combos),mba797Pools=x=>[...new Set(mba776Keys(x).join('').split(''))],mba776Pairs=()=>[],mba776Matches=()=>[];
let rows={d:{id:'d',name:'Faisal',createdAt:1}},failRoster=false,failCleanup=false,n=0;
const ref=(db,path)=>path,snap=v=>({val:()=>deep(v),exists:()=>true}),get=async()=>snap(rows),uid=p=>p+'_'+(++n);
const onValue=()=>()=>{};
const runTransaction=async(path,fn)=>{const next=fn(deep(rows));if(next===undefined)return {committed:false};if(failCleanup&&Object.keys(next||{}).length===0)throw Error('network cleanup interrupted');rows=next||{};return {committed:true,snapshot:snap(rows)};};
async function mba776Save(id,mutate){if(failRoster)throw Error('network roster interrupted');const next=deep(t);mutate(next);Object.assign(t,next);return true;}
function mba37RegistrationView(){return '';} function render(){}
`;
vm.runInContext(mock+'\n'+fs.readFileSync(__dirname+'/draft-core.js','utf8')+'\n'+fs.readFileSync(__dirname+'/draft-ui.js','utf8')+`
mba1160State={scope:mba1160Scope(t),rows:deep(rows),ready:true,error:''};
this.api={t,state:()=>deep(rows),notice:()=>mba1160Notice,choose:()=>mba1160Selection.set('d',{name:'Faisal',from:'',pool:'J'}),save:()=>mba1160SaveCategories(t,mba1160State.scope,deep(rows)),setFailRoster:v=>failRoster=v,setFailCleanup:v=>failCleanup=v,changeOnline:()=>{rows.z={id:'z',name:'Other',createdAt:2};},staleWrite:expected=>mba1160DraftTx(t,mba1160State.scope,x=>x,expected)};
`,ctx);
(async()=>{
 const a=ctx.api;let checks=0;a.choose();a.setFailRoster(true);await assert.rejects(a.save(),/network roster interrupted/);checks++;assert.equal(a.state().d.claim.pool,'J');assert.equal(a.t.mbaLeague.players.d,undefined);checks+=2;
 a.setFailRoster(false);a.setFailCleanup(true);await a.save();assert.equal(a.t.mbaLeague.players.d.pool,'J');assert(a.state().d.claim);assert(a.notice().includes('finish draft cleanup'));checks+=3;
 a.setFailCleanup(false);await a.save();assert.equal(a.state().d,undefined);assert.equal(Object.keys(a.t.mbaLeague.players).length,2);assert.equal(a.notice(),'Categories saved successfully.');checks+=3;
 const old=a.state();a.changeOnline();await assert.rejects(a.staleWrite(old),/Draft list changed online/);checks++;
 console.log(checks+' draft transaction/retry assertions passed (mock Firebase).');
})().catch(e=>{console.error(e);process.exit(1)});
