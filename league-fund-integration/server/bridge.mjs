// Isolated, durable TEST bridge. It accepts injected trusted native ledger
// snapshots and TEST identities; never contacts Firebase or live accounts.
import {readFile,writeFile,rename,mkdir} from 'node:fs/promises';
import {dirname} from 'node:path';
import {createServer} from 'node:http';
import {createHash,timingSafeEqual} from 'node:crypto';
import {initialState,totals,transition} from './transfer-core.mjs';
import {nativeTournament,nativeShuttle} from './native-finance.mjs';
const copy=x=>structuredClone(x);
const ensure=(v,m,status=400)=>{if(!v){const e=Error(m);e.status=status;throw e}};
const validId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(s);
const digest=s=>createHash('sha256').update(s).digest();
const moneySafe=n=>Number.isSafeInteger(n);
function aggregate(states,except){
 let n=0;
 for(const [id,s] of Object.entries(states))if(id!==except)for(const e of s.entries)if(e.status==='posted')n+=(e.direction??'toShuttle')==='toShuttle'?e.amount:-e.amount;
 return n;
}
export async function createBridge({path,native,identities}){
 ensure(native?.testOnly===true,'Only synthetic TEST native data allowed');
 ensure(Array.isArray(identities)&&identities.length>0,'TEST identities required');
 let db;
 try{db=JSON.parse(await readFile(path,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e;db={schema:1,states:{},requests:{}}}
 ensure(db.schema===1,'Unknown bridge storage version');
 let queue=Promise.resolve();
 function serial(task){const p=queue.then(task);queue=p.catch(()=>{});return p}
 function authenticate(header,app){
  const token=String(header??'').replace(/^Bearer /,'');
  const who=identities.find(x=>x.app===app&&timingSafeEqual(digest(token),digest(x.token)));
  ensure(who?.superAdmin===true,'Super Admin TEST identity required',403);
  return who;
 }
 function actual(id,state){
  ensure(Object.hasOwn(native.tournaments,id),'Tournament not found',404);const t=native.tournaments[id];
  const f=nativeTournament(t.ledger);
  f.shuttleBaseBalance=nativeShuttle(native.shuttle)+aggregate(state.states,id);
  ensure(Object.values(f).every(moneySafe),'Invalid finance total');
  return f;
 }
 function getState(id,state){ensure(Object.hasOwn(native.tournaments,id),'Tournament not found',404);const t=native.tournaments[id];return (Object.hasOwn(state.states,id)?state.states[id]:null)??initialState(id,t.name)}
 function view(id,app,state){
  const row=getState(id,state),f=totals(row,actual(id,state));
  return {testOnly:true,tournamentId:id,tournamentName:row.tournamentName,auto:row.auto,closed:row.closed,draft:app==='shuttle'?row.shuttleDraft:row.draft,total:f,entries:row.entries.filter(e=>!e.archived).map(({id,direction,amount,retainedAtTransfer,roundedTo,note,status,postedAt,reversedAt,reversalReason})=>({id,direction,amount,retainedAtTransfer,roundedTo,note,status,postedAt,reversedAt,reversalReason})),nativeBalance:app==='shuttle'?nativeShuttle(native.shuttle):f.balance};
 }
 async function persist(next){await mkdir(dirname(path),{recursive:true});const tmp=path+'.tmp';await writeFile(tmp,JSON.stringify(next),{mode:0o600});await rename(tmp,path);db=next}
 function list(){return Object.entries(native.tournaments).map(([id,t])=>({id,name:t.name}))}
 async function command(id,app,who,raw){
  ensure(validId(raw?.requestId),'Unique request ID required');
  ensure(typeof raw.action==='string','Command required');
  const input={action:raw.action,amount:raw.amount,step:raw.step,value:raw.value,note:raw.note,id:raw.id,reason:raw.reason,requestId:raw.requestId};
  const hash=createHash('sha256').update(JSON.stringify(input)).digest('hex');
  const key=createHash('sha256').update(app+'|'+who.actor+'|'+raw.requestId).digest('hex');
  return serial(async()=>{
   const old=db.requests[key];
   if(old){ensure(old.hash===hash&&old.id===id,'Request ID was already used for another command',409);return view(id,app,db)}
   const next=copy(db),s=getState(id,next),f=actual(id,next);
   next.states[id]=transition(s,input,{finance:f,app,actor:who.actor,superAdmin:true,now:Date.now()});
   next.requests[key]={hash,id};await persist(next);
   return view(id,app,db);
  });
 }
 return {authenticate,list,view:(id,app)=>serial(()=>view(id,app,db)),command};
}
export function createHttpServer(bridge){
 return createServer(async(req,res)=>{
  const reply=(status,payload)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(payload))};
  try{
   const url=new URL(req.url,'http://localhost'),app=req.headers['x-mba-app'];
   ensure(app==='tournaments'||app==='shuttle','Invalid app',403);
   const actor=bridge.authenticate(req.headers.authorization,app);
   if(req.method==='GET'&&url.pathname==='/api/league-funds/tournaments')return reply(200,{testOnly:true,tournaments:bridge.list()});
   const m=/^\/api\/league-funds\/([a-zA-Z0-9_-]{1,100})$/.exec(url.pathname);
   ensure(m,'Endpoint not found',404);
   if(req.method==='GET')return reply(200,await bridge.view(m[1],app));
   ensure(req.method==='POST','Method not allowed',405);
   ensure(String(req.headers['content-type']??'').startsWith('application/json'),'JSON required',415);
   let body='';for await(const chunk of req){body+=chunk;ensure(body.length<=8192,'Request too large',413)}
   let raw;try{raw=JSON.parse(body)}catch{throw Object.assign(Error('Invalid JSON'),{status:400})}
   return reply(200,await bridge.command(m[1],app,actor,raw));
  }catch(e){return reply(e.status??400,{error:String(e.message??e).slice(0,200)})}
 });
}
