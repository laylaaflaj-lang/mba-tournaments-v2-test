/* MBA TEST 11.60 — private draft path, admin-only UI, idempotent promotion. */
const MBA1160_DRAFT_PATH='v3/playerDraftsV1160/';
let mba1160State={scope:'',rows:{},ready:false,error:'',off:null},mba1160Busy=false,mba1160Notice='',mba1160Selection=new Map(),mba1160ShareBusy=false;
const mba1160Scope=t=>authUser&&isSuper()&&t?.mbaLeague?.version===1?authUser.uid+'|'+authGeneration+'|'+t.id:'';
const mba1160Path=t=>ref(db,MBA1160_DRAFT_PATH+t.id);
const mba1160Canon=v=>JSON.stringify(mba761Canonical(v));
const mba1160Current=t=>isSuper()&&!!authUser&&mba1160State.scope===mba1160Scope(t)&&active()?.id===t.id&&page==='registration';
const mba1160CanEdit=t=>mba1160Current(t)&&mba776Admin()&&mba1160State.ready&&!mba1160State.error&&!mba1160Busy&&!mba862Completed(t);
function mba1160Watch(){
 const t=active(),scope=page==='registration'&&!mbaV75LiveRequested()&&remoteReady&&!readError&&!mba763Denied()?mba1160Scope(t):'';
 if(scope===mba1160State.scope)return;
 mba1160State.off?.();mba1160State={scope,rows:{},ready:false,error:'',off:null};mba1160Selection.clear();mba1160Notice='';
 if(!scope)return;
 const state=mba1160State;
 state.off=onValue(mba1160Path(t),snap=>{
  if(mba1160State!==state||!mba1160Current(t))return;
  state.rows=mba1160Map(snap.val());state.ready=true;state.error='';
  if(!mba1160Busy)render();
 },err=>{if(mba1160State!==state||!mba1160Current(t))return;state.ready=false;state.error=errText(err);if(!mba1160Busy)render();});
}
function mba1160Selected(p){const s=mba1160Selection.get(p.id);return s?.name===p.name&&s.from===(p.pool||'')?s.pool:(p.pool||'');}
function mba1160Panel(t){
 const ready=mba1160State.scope===mba1160Scope(t)&&mba1160State.ready&&!mba1160State.error;
 const draft=ready?mba1160State.rows:{},rows=mba1160Rows(t,draft),pools=mba797Pools(t),confirmed=rows.filter(p=>p.status==='confirmed').length,editing=ready&&!mba1160Busy&&!writePending&&!mba862Completed(t);
 const dis=editing?'':' disabled',sources=store.tournaments.filter(x=>x.id!==t.id);
 const select=p=>'<select data-mba1160-pool="'+esc(p.id)+'" aria-label="Category for '+esc(p.name)+'"'+(!editing||p.status==='pending'?' disabled':'')+'>'+ (p.status==='confirmed'?'':'<option value="">Select</option>') +pools.map(k=>'<option value="'+esc(k)+'" '+(mba1160Selected(p)===k?'selected':'')+'>'+esc(k)+'</option>').join('')+'</select>';
 const tr=rows.map((p,i)=>'<tr><td class="mba1160-player"><span>'+String(i+1)+'.</span> '+esc(p.name)+'</td><td><span class="mba1160-status '+esc(p.status)+'">'+(p.status==='confirmed'?'Confirmed':p.status==='pending'?'Pending save':'Draft')+'</span></td><td>'+select(p)+'</td><td><div class="mba1160-row-actions"><button type="button" class="btn" data-mba1160-action="edit" data-id="'+esc(p.id)+'" aria-label="Edit '+esc(p.name)+'" title="Edit"'+(!editing||p.status==='pending'?' disabled':'')+'>✎</button><button type="button" class="btn danger-outline" data-mba1160-action="delete" data-id="'+esc(p.id)+'" aria-label="Delete '+esc(p.name)+'" title="Delete"'+(!editing||p.status==='pending'?' disabled':'')+'>×</button></div></td></tr>').join('');
 const cleanup=Object.keys(draft).filter(id=>Object.hasOwn(mba1160Players(t),id)).length;
 return '<section class="card mba1160-panel" id="mba1160-panel"><div class="mba1160-heading"><h2>Player Draft List</h2><span>'+rows.length+' Players · <b>'+confirmed+' Confirmed</b> · '+(rows.length-confirmed)+' Draft</span></div><p class="helper">Add names now. Assign categories when players are finalised.</p>'+
 (!ready?'<p class="notice">'+esc(mba1160State.error?'Private Draft storage unavailable ('+mba1160State.error+'). Contact Super Admin; TEST rules may still need deployment.':'Loading private draft players…')+'</p>':'')+
 (mba862Completed(t)?'<p class="helper">Completed tournament • read-only.</p>':'')+
 '<form id="mba1160-add" class="mba1160-add"><input name="name" required maxlength="80" placeholder="Player name" aria-label="Player name" autocomplete="off"'+dis+'><button class="btn primary" type="submit"'+dis+'>＋ Add</button></form>'+
 '<form id="mba1160-import" class="mba1160-import"><label for="mba1160-source">Import from Previous Tournament</label><div><select id="mba1160-source" name="source" required'+(!sources.length?' disabled':dis)+'><option value="">'+(sources.length?'Select tournament':'No previous tournaments')+'</option>'+sources.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+' · '+esc(dateShow(x.date))+'</option>').join('')+'</select><button type="submit" class="btn primary"'+(!sources.length?' disabled':dis)+'>Import to Draft</button></div><small>Names only · No old categories, teams or payments</small></form>'+
 '<div class="mba1160-table"><table><thead><tr><th>Player</th><th>Status</th><th>Category</th><th>Edit</th></tr></thead><tbody>'+(tr||'<tr><td colspan="4" class="helper">No players yet.</td></tr>')+'</tbody></table></div>'+
 '<div class="mba1160-actions"><button type="button" class="btn primary" data-mba1160-action="save"'+dis+'>Save Categories'+(cleanup?' / Retry cleanup':'')+'</button><button type="button" class="btn danger-outline" data-mba1160-action="clear"'+dis+'>Clear Draft</button></div>'+
 (mba1160Notice?'<div class="mba1160-message" role="status"><span>✓ '+esc(mba1160Notice)+'</span><button type="button" class="btn" data-mba1160-action="dismiss">OK</button></div>':'')+
 '<div class="mba1160-share"><h3>Share Player List</h3><div class="mba1160-share-buttons"><button type="button" class="btn" data-mba1160-share="png"'+(!ready||!rows.length?' disabled':'')+'>HD Image</button><button type="button" class="btn" data-mba1160-share="pdf"'+(!ready||!rows.length?' disabled':'')+'>PDF</button><button type="button" class="btn" data-mba1160-share="share"'+(!ready||!rows.length?' disabled':'')+'>WhatsApp / Share</button><button type="button" class="btn" data-mba1160-share="share-pdf"'+(!ready||!rows.length?' disabled':'')+'>Share PDF</button></div></div></section>';
}
const mba1160RegBefore=mba37RegistrationView;
mba37RegistrationView=function(t){const old=mba1160RegBefore(t);return t?.mbaLeague?.version===1&&isSuper()?mba1160Panel(t)+old:old;};
const mba1160RenderBefore=render;
render=function(){mba1160RenderBefore();mba1160Watch();};
function mba1160AssertContext(t,scope){need(mba1160Current(t)&&scope===mba1160State.scope&&mba776Admin()&&!mba862Completed(active()),'Tournament or permissions changed. Review and retry.');}
async function mba1160DraftTx(t,scope,mutate,expected){
 mba1160AssertContext(t,scope);
 const path=mba1160Path(t),snap=await get(path),old=mba1160Map(snap.val()),base=mba1160Canon(old);
 mba1160AssertContext(t,scope);
 if(expected!==undefined)need(mba1160Canon(expected)===base,'Draft list changed online. Review and retry.');
 const next=mutate(deep(old));need(next&&typeof next==='object','Draft operation failed.');
 if(mba1160Canon(next)===base)return old;
 const tx=await runTransaction(path,cur=>mba1160Current(t)&&scope===mba1160State.scope&&mba1160Canon(mba1160Map(cur))===base?(Object.keys(next).length?next:null):undefined,{applyLocally:false});
 need(tx.committed,'Draft list changed online. Review and retry.');
 const actual=mba1160Map(tx.snapshot.val());if(mba1160Current(t)&&scope===mba1160State.scope)mba1160State.rows=actual;
 return actual;
}
async function mba1160Run(t,fn){
 need(mba1160CanEdit(t),'Super Admin online access required; draft storage must be ready.');
 const scope=mba1160State.scope;mba1160Busy=true;mba1160Notice='';
 try{await fn(scope);}catch(err){alert('Player Draft List: '+errText(err));}finally{mba1160Busy=false;if(mba1160Current(t)&&scope===mba1160State.scope)render();}
}
function mba1160Success(t,scope,message){if(mba1160Current(t)&&scope===mba1160State.scope)mba1160Notice=message;}
document.addEventListener('change',e=>{
 const el=e.target.closest?.('[data-mba1160-pool]');if(!el)return;
 const t=active(),p=mba1160Rows(t,mba1160State.rows).find(x=>x.id===el.dataset.mba1160Pool);
 if(!p||!mba1160CanEdit(t)||p.status==='pending')return;
 mba1160Selection.set(p.id,{name:p.name,from:p.pool||'',pool:el.value});
},true);
document.addEventListener('submit',e=>{
 const form=e.target;if(!['mba1160-add','mba1160-import'].includes(form.id))return;
 e.preventDefault();e.stopImmediatePropagation();const t=active(),data=new FormData(form),expected=deep(mba1160State.rows);
 if(!t||!mba1160CanEdit(t))return;
 mba1160Run(t,async scope=>{
  if(form.id==='mba1160-add'){
   const name=mba1160Name(data.get('name'));mba1160AssertName(t,expected,name);
   await mba1160DraftTx(t,scope,draft=>{mba1160AssertName(active(),draft,name);const id=uid('draft');need(!draft[id]&&!mba1160Players(active())[id],'Player ID collision. Retry.');draft[id]={id,name,createdAt:Date.now()};return draft;},expected);
   mba1160Success(t,scope,'Player added to Draft.');return;
  }
  const source=String(data.get('source')||'');need(source&&source!==t.id&&store.tournaments.some(x=>x.id===source),'Select a previous tournament.');
  const snap=await get(ref(db,'v3/tournaments/'+source));need(snap.exists(),'Source tournament unavailable.');
  mba1160AssertContext(t,scope);const src=dbToTournament(snap.val(),source),names=mba1160SourceNames(src);
  const preview=mba1160Import(active(),expected,names,()=>uid('draft'),Date.now());
  if(!confirm('Import names from '+src.name+'?\n'+preview.added+' new · '+preview.skipped+' duplicates · '+preview.invalid+' invalid.\nNo old categories, fees, fixtures or teams are copied.'))return;
  let plan;await mba1160DraftTx(t,scope,draft=>{plan=mba1160Import(active(),draft,names,()=>uid('draft'),Date.now());return plan.next;},expected);
  mba1160Success(t,scope,plan.added+' imported · '+plan.skipped+' duplicates skipped'+(plan.invalid?' · '+plan.invalid+' invalid names skipped':'')+'.');
 }).catch(err=>alert(errText(err)));
},true);
async function mba1160SaveCategories(t,scope,expected){
 const rows=mba1160Rows(t,expected),claims=[],moves=[],token=uid('promotion');
 for(const p of rows){
  const pool=mba1160Selected(p);
  if(p.status==='confirmed'&&pool!==p.pool)moves.push({id:p.id,name:p.name,from:p.pool,pool});
  else if(p.status==='pending')claims.push({...p});
  else if(p.status==='draft'&&pool)claims.push({...p,claim:{token,pool}});
 }
 const cleanupIds=Object.keys(expected).filter(id=>Object.hasOwn(mba1160Players(t),id));
 if(!claims.length&&!moves.length&&!cleanupIds.length){alert('Select at least one category or change an existing category.');return;}
 // Preflight all modifications on a copy; no draw is cleared implicitly.
 mba1160ApplyRoster(deep(t),claims,moves);
 if(claims.length){
  await mba1160DraftTx(t,scope,draft=>{
   for(const p of claims){const old=draft[p.id];need(old&&old.name===p.name,'Draft player changed. Review and retry.');
    if(old.claim)need(old.claim.pool===p.claim.pool&&old.claim.token===p.claim.token,'Pending category changed. Review and retry.');
    else draft[p.id]={...old,claim:p.claim};
   }return draft;
  },expected);
 }
 mba1160AssertContext(t,scope);
 if(claims.length||moves.length){
  const saved=await mba776Save(t.id,x=>mba1160ApplyRoster(x,claims,moves));
  need(saved,'Category save did not complete. Pending drafts can be retried.');
 }
 mba1160Selection.clear();
 // If the roster commit succeeded but cleanup is interrupted, its stable player ID
 // hides the duplicate and a later Save Categories retries cleanup without reimport.
 const savedTournament=active();need(savedTournament?.id===t.id&&isSuper(),'Tournament changed after save. Reopen to finish cleanup.');
 try{
  await mba1160DraftTx(t,scope,draft=>{
   for(const id of Object.keys(draft))if(Object.hasOwn(mba1160Players(savedTournament),id))delete draft[id];
   return draft;
  });
  mba1160Success(t,scope,'Categories saved successfully.');
 }catch(err){mba1160Success(t,scope,'Categories saved. Tap Save Categories again to finish draft cleanup.');}
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-mba1160-action]');if(!b)return;
 e.preventDefault();e.stopImmediatePropagation();const t=active(),action=b.dataset.mba1160Action,id=b.dataset.id;
 if(action==='dismiss'){mba1160Notice='';render();return;}if(!t||!mba1160CanEdit(t))return;
 const expected=deep(mba1160State.rows),p=mba1160Rows(t,expected).find(x=>x.id===id);
 mba1160Run(t,async scope=>{
  if(action==='save'){await mba1160SaveCategories(t,scope,expected);return;}
  if(action==='clear'){
   const n=mba1160DraftRows(expected,t).filter(x=>!x.claim).length;if(!n){alert('No unconfirmed drafts to clear. Pending saves must be retried.');return;}
   if(!confirm('Clear '+n+' draft player(s)? Confirmed players and pending saves remain.'))return;
   await mba1160DraftTx(t,scope,draft=>{for(const x of mba1160DraftRows(draft,active()))if(!x.claim)delete draft[x.id];return draft;},expected);
   mba1160Selection.clear();mba1160Success(t,scope,'Draft players cleared.');return;
  }
  need(p&&p.status!=='pending','Player is missing or has a pending category save.');
  if(action==='edit'){
   const raw=prompt('Player name',p.name);if(raw===null)return;const name=mba1160Name(raw);mba1160AssertName(t,expected,name,p.id);
   if(p.status==='confirmed'){const ok=await mba776Save(t.id,x=>mba1160RenameConfirmed(x,p.id,p.name,name));need(ok,'Name save did not complete.');}
   else await mba1160DraftTx(t,scope,draft=>{need(draft[id]&&!draft[id].claim&&draft[id].name===p.name,'Draft player changed.');mba1160AssertName(active(),draft,name,id);draft[id]={...draft[id],name};return draft;},expected);
   mba1160Selection.delete(id);mba1160Success(t,scope,'Player name saved.');return;
  }
  if(action==='delete'){
   if(!confirm('Delete '+p.name+'?'+(p.status==='confirmed'?' This archives the confirmed player and preserves payment history.':'')))return;
   if(p.status==='confirmed'){
    mba1160DeleteConfirmed(deep(t),id,p.name); // preflight before touching anything
    if(expected[id])await mba1160DraftTx(t,scope,draft=>{need(Object.hasOwn(mba1160Players(active()),id),'Confirmed player changed.');delete draft[id];return draft;},expected);
    const ok=await mba776Save(t.id,x=>mba1160DeleteConfirmed(x,id,p.name));need(ok,'Player deletion did not complete.');
   }else await mba1160DraftTx(t,scope,draft=>{need(draft[id]&&!draft[id].claim&&draft[id].name===p.name,'Draft player changed.');delete draft[id];return draft;},expected);
   mba1160Selection.delete(id);mba1160Success(t,scope,'Player deleted.');
  }
 }).catch(err=>alert(errText(err)));
},true);
async function mba1160Logo(){
 const img=new Image();img.src='./mba-icon-192-v1129.png';
 if(img.decode)await img.decode();else await new Promise((ok,no)=>{if(img.complete&&img.naturalWidth)ok();else{img.onload=ok;img.onerror=no;}});
 need(img.naturalWidth>0,'Official MBA logo could not load; retry the export.');return img;
}
async function mba1160ShareCanvases(t,rows){
 const logo=await mba1160Logo(),W=1240,H=1754,P=46,perPage=22,total=Math.ceil(rows.length/perPage),pages=[];
 const title=(c,txt,x,y,size,width,color='#102345')=>{c.fillStyle=color;c.font='bold '+size+'px system-ui, sans-serif';c.fillText(String(txt),x,y,width);};
 function nameLines(c,name,x,y,width){
  // Preserve long names, including Malayalam, with at most two fitted lines.
  c.fillStyle='#102345';let size=32,parts=[name];const chars=Array.from(name);
  function wrap(){c.font='600 '+size+'px system-ui, sans-serif';if(c.measureText(name).width<=width)return [name];let a='',b='';for(const ch of chars){if(!b&&c.measureText(a+ch).width<=width)a+=ch;else b+=ch;}return [a.trim(),b.trim()];}
  do{parts=wrap();if(parts.length===1||c.measureText(parts[1]).width<=width)break;size-=2;}while(size>18);
  c.font='600 '+size+'px system-ui, sans-serif';if(parts.length===1)c.fillText(parts[0],x,y+10,width);else{c.fillText(parts[0],x,y-6,width);c.fillText(parts[1],x,y+26,width);}
 }
 for(let i=0;i<total;i++){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const c=canvas.getContext('2d');need(c,'Image export unavailable.');
  c.fillStyle='#f4f8fc';c.fillRect(0,0,W,H);c.fillStyle='#102345';c.fillRect(0,0,W,197);c.fillStyle='#f7c550';c.fillRect(0,197,W,8);
  c.fillStyle='#fff';c.fillRect(P,28,128,128);c.drawImage(logo,P,28,128,128);title(c,'MBA Tournaments',196,73,49,W-243,'#fff');title(c,t.name,196,125,36,W-243,'#fff');title(c,dateShow(t.date),196,161,27,W-243,'#e5edf8');
  const confirmed=rows.filter(p=>p.status==='confirmed').length;title(c,'Player Draft List',P,262,43,W-2*P);title(c,rows.length+' players · '+confirmed+' confirmed · '+(rows.length-confirmed)+' draft',P,301,25,W-2*P);
  c.fillStyle='#cfe0f5';c.fillRect(P,325,W-2*P,50);title(c,'Player',P+15,359,27,570);title(c,'Status',780,359,27,200);title(c,'Category',1002,359,27,170);
  const list=rows.slice(i*perPage,(i+1)*perPage);
  for(let j=0;j<list.length;j++){const p=list[j],y=375+j*58;c.fillStyle=j%2?'#f3f7fc':'#ffffff';c.fillRect(P,y,W-2*P,58);c.strokeStyle='#d9e2ee';c.beginPath();c.moveTo(P,y+58);c.lineTo(W-P,y+58);c.stroke();
   nameLines(c,(i*perPage+j+1)+'. '+p.name,P+15,y+24,680);const conf=p.status==='confirmed';c.fillStyle=conf?'#d6f2d4':'#ffebbc';c.fillRect(772,y+10,192,39);title(c,conf?'Confirmed':p.status==='pending'?'Pending save':'Draft',782,y+37,24,176,conf?'#146128':'#794600');title(c,p.pool||'—',1040,y+37,30,110);
  }
  c.fillStyle='#102345';c.fillRect(0,H-67,W,67);title(c,'App created by Usthad',P,H-25,26,W-2*P,'#fff');title(c,(i+1)+' / '+total,W-146,H-25,25,100,'#fff');pages.push(canvas);
 }return pages;
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-mba1160-share]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();
 const t=active(),scope=mba1160State.scope;if(!t||!mba1160Current(t)||!mba1160State.ready||mba1160ShareBusy)return;const rows=mba1160Rows(t,mba1160State.rows),format=b.dataset.mba1160Share;
 if(!rows.length)return;
 if(rows.some(p=>p.status!=='confirmed')&&!confirm('Share this list including unconfirmed draft names?'))return;
 mba1160ShareBusy=true;b.disabled=true;
 (async()=>{
  const pages=await mba1160ShareCanvases(t,rows);need(mba1160Current(t)&&scope===mba1160State.scope,'Tournament changed. Reopen the list to share.');
  const stem=mbaFileStem(t.name)+'-Player-List',pdf=format==='pdf'||format==='share-pdf',files=[];
  if(pdf)files.push(new File([mbaPdfFromCanvases(pages,'portrait')],stem+'.pdf',{type:'application/pdf'}));
  else for(let i=0;i<pages.length;i++)files.push(new File([await mbaCanvasBlob(pages[i])],stem+(pages.length>1?'-'+(i+1):'')+'.png',{type:'image/png'}));
  if(format==='share'||format==='share-pdf'){
   if(navigator.share&&navigator.canShare?.({files})){try{await navigator.share({files,title:t.name+' Player List'});return;}catch(err){if(err.name==='AbortError')return;}}
   alert('Direct sharing is unavailable. Files will download; attach them in WhatsApp or your group.');
  }
  if(files.length===1)await mbaDownloadBlob(files[0],files[0].name);
  else await mbaDownloadBlob(await mbaV374PngZip(files),stem+'-HD-Pages.zip');
 })().catch(err=>alert('Player list export: '+errText(err))).finally(()=>{mba1160ShareBusy=false;if(b.isConnected)b.disabled=false;});
},true);
