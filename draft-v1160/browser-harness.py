from pathlib import Path
import shutil
p=Path(__file__).parent
base=(p/'base.html').read_text()
# Use the real base CSS and our extension, no network/SDK or live data.
css=base[base.index('<style>')+7:base.index('</style>')]
skin='<style>'+css+'\n'+(p/'draft.css').read_text()+'</style>'
s=base[base.index('function mbaPdfFromCanvases('):base.index('async function mbaFilesFromCanvases(')]
helpers=r"""
const authUser={uid:'owner'},authGeneration=1,db={},page='registration',remoteReady=true,readError=false,writePending=false;
const deep=x=>JSON.parse(JSON.stringify(x)),need=(v,m)=>{if(!v)throw Error(m)};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateShow=s=>s||'—',errText=e=>e?.message||String(e);
let seq=0;const uid=p=>p+'_'+(++seq);let deny=false;
const t={id:'sixth',name:'6th MBA League',date:'09-01-2027',mbaLeague:{version:1,combos:{AB:'AB',CD:'CD',EF:'EF',GH:'GH',IJ:'IJ'},players:{x:{id:'x',name:'Ameen',pool:'A',club:''}},locked:{}},categories:[],teams:[],fixtures:[],results:{},settings:{}};
const src={id:'fifth',name:'5th MBA League',date:'21-11-2026',mbaLeague:{version:1,players:{a:{id:'a',name:'Ameen',pool:'A'},b:{id:'b',name:'Faisal',pool:'B'},c:{id:'c',name:'Bava',pool:'C'}}},teams:[],categories:[]};
const store={tournaments:[t,src]},active=()=>t,isSuper=()=>true,mba776Admin=()=>true,mba862Completed=()=>false,mbaV75LiveRequested=()=>false,mba763Denied=()=>false;
const mba776Keys=x=>Object.values(x.mbaLeague.combos),mba797Pools=x=>[...new Set(mba776Keys(x).join('').split(''))].sort(),mba776Pairs=()=>[],mba776Matches=()=>[];
const mba761Canonical=v=>v===null||v===undefined?null:typeof v!=='object'?v:Object.keys(v).length?Object.fromEntries(Object.keys(v).sort().filter(k=>v[k]!=null).map(k=>[k,mba761Canonical(v[k])])):null;
const ref=(db,path)=>path;let privateRows={};const listeners=new Set();const snap=v=>({val:()=>deep(v),exists:()=>v!==null});
const get=async path=>{if(deny)throw Error('permission_denied');return snap(path.includes('playerDrafts')?privateRows:src);};
const onValue=(path,cb,err)=>{listeners.add(cb);queueMicrotask(()=>deny?err(Error('permission_denied')):cb(snap(privateRows)));return()=>listeners.delete(cb);};
const runTransaction=async(path,fn)=>{if(deny)throw Error('permission_denied');const result=fn(deep(privateRows));if(result===undefined)return {committed:false,snapshot:snap(privateRows)};privateRows=result||{};for(const cb of listeners)queueMicrotask(()=>cb(snap(privateRows)));return{committed:true,snapshot:snap(privateRows)};};
const dbToTournament=(v,id)=>v;
async function mba776Save(id,mutate){const next=deep(t);mutate(next);Object.assign(t,next);render();return true;}
const mbaFileStem=s=>s.replace(/[^a-zA-Z0-9]+/g,'-');
const mbaCanvasBlob=c=>new Promise(resolve=>c.toBlob(resolve,'image/png'));
let exportsMade=[];async function mbaDownloadBlob(b,n){exportsMade.push({name:n,type:b.type,size:b.size});}
const mbaV374PngZip=async files=>new Blob(files,{type:'application/zip'});
function mba37RegistrationView(t){return '<section class="card"><h2>Existing registration and category controls</h2></section>';}
function render(){document.querySelector('#view').innerHTML=mba37RegistrationView(t);}
window.getTestState=()=>({t:deep(t),draft:deep(privateRows),exports:deep(exportsMade)});
"""
logo=p.parent/'mba-icon-192-v1129.png'
if not logo.exists(): logo=p.parent/'mba-preview/MBA Official Permanent Logo.png'
shutil.copyfile(logo,p/'mba-icon-192-v1129.png')
html='<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'+skin+'</head><body><header><div class="container" style="display:flex;gap:12px;align-items:center"><img width="56" height="56" src="mba-icon-192-v1129.png"><div><h1 style="font-size:22px">MBA Tournaments</h1><p>6th MBA League · 09-01-2027</p></div></div></header><main class="container"><div id="view"></div></main><script>'+helpers+'\n'+s+'\n'+(p/'draft-core.js').read_text()+'\n'+(p/'draft-ui.js').read_text()+'\nrender();</script></body></html>'
(p/'browser-harness.html').write_text(html)
