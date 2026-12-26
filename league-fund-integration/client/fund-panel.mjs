// Shared app panel for same-origin TEST API; never connects directly to the
// other Firebase database. Production activation is deliberately separate.
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'₹'+(n/100).toLocaleString('en-IN',{maximumFractionDigits:2});
export function parseAmount(value){
 const s=String(value??'').trim();
 if(!/^\d+(?:\.\d{1,2})?$/.test(s))throw Error('Enter a valid amount, up to 2 decimal places');
 const [r,p='']=s.split('.'),n=Number(r)*100+Number(p.padEnd(2,'0'));
 if(!Number.isSafeInteger(n)||n<=0)throw Error('Enter a positive amount');
 return n;
}
const rid=()=>crypto.randomUUID();
const paths={clear:'M3 12a9 9 0 1 0 3-7 M3 3v6h6',delete:'M4 7h16 M10 11v6 M14 11v6 M6 7l1 13h10l1-13 M9 7V4h6v3',reverse:'M8 6l-5 5 5 5 M3 11h12a5 5 0 0 1 5 5v4',refresh:'M3 12a9 9 0 1 0 3-7 M3 3v6h6'};
const icon=(action,label,id='')=>`<button type="button" class="mbaf-icon" data-action="${action}" data-id="${e(id)}" title="${e(label)}" aria-label="${e(label)}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[action]??paths.delete}"/></svg></button>`;
export function createFundClient({app,token,fetcher=fetch}){
 if(!['tournaments','shuttle'].includes(app)||typeof token!=='function')throw Error('Invalid app identity');
 async function request(path,command){
  const auth=await token();if(!auth)throw Error('Sign in again');
  const response=await fetcher('/api/league-funds/'+encodeURIComponent(path),{cache:'no-store',credentials:'same-origin',headers:{'X-MBA-App':app,Authorization:'Bearer '+auth,'Content-Type':'application/json'},method:command?'POST':'GET',...(command?{body:JSON.stringify(command)}:{})});
  const json=await response.json();
  if(!response.ok)throw Error(json.error||'Fund request failed');
  if(json.testOnly!==true)throw Error('Unexpected bridge environment');return json;
 }
 return {list:()=>request('tournaments'),read:id=>request(id),command:(id,data)=>request(id,{requestId:rid(),...data})};
}
const css=`<style>.mbaf{display:grid;gap:8px;max-width:100%;font-size:inherit}.mbaf h3{margin:2px 0}.mbaf .mbaf-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:space-between}.mbaf .mbaf-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.mbaf .mbaf-cell{border:1px solid #9aa4af66;padding:8px;border-radius:7px}.mbaf small{display:block}.mbaf input,.mbaf select{min-width:0;max-width:100%;font:inherit}.mbaf .mbaf-value{width:min(100%,150px)}.mbaf button{cursor:pointer;min-height:34px}.mbaf button:disabled{opacity:.5;cursor:not-allowed}.mbaf .mbaf-icon{width:34px;height:34px;display:inline-grid;place-items:center;padding:5px}.mbaf svg{height:18px;width:18px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.mbaf .mbaf-history{border-top:1px solid #9aa4af66;padding:6px 0}.mbaf .mbaf-status{min-height:1.2em}.mbaf .mbaf-ok{color:#16834f}.mbaf .mbaf-warn{color:#bd4a36}</style>`;
export function mountFundPanel(el,{app,token,tournamentId,enabled=false,fetcher}){
 if(!el)return;
 if(el.dataset.mbafMounted)return;
 el.dataset.mbafMounted='1';
 if(!enabled){el.innerHTML='<p>Fund Transfer TEST integration prepared. The authenticated bridge is not configured; financial actions are disabled.</p>';return}
 const client=createFundClient({app,token,fetcher});
 let id=tournamentId||'',state=null,list=[],busy=false,message='',retry=null;
 const isShuttle=app==='shuttle';
 function render(){
  if(!el.isConnected)return;
  const s=state,available=s?(isShuttle?s.total.shuttleBalance:s.total.available):0,
    outgoing=s?.entries.some(x=>x.status==='posted'&&(x.direction??'toShuttle')==='toShuttle'),
    locked=!isShuttle&&outgoing,
    amount=s?.draft?.amount??(isShuttle?0:available),
    history=s?.entries??[];
  const sum=(direction)=>history.filter(x=>x.status==='posted'&&(x.direction??'toShuttle')===direction).reduce((a,x)=>a+x.amount,0);
  const ins=isShuttle?sum('toShuttle'):sum('toTournaments'),outs=isShuttle?sum('toTournaments'):sum('toShuttle');
  const select=isShuttle?`<label>Tournament <select data-action="select">${list.map(t=>`<option value="${e(t.id)}" ${t.id===id?'selected':''}>${e(t.name)}</option>`).join('')}</select></label>`:'';
  el.innerHTML=css+`<div class="mbaf"><div class="mbaf-row"><h3>League Fund · TEST</h3>${icon('refresh','Refresh linked balance')}</div>${select}${s?`<small>${e(s.tournamentName)} · ${isShuttle?'Other Fund':'MBA Shuttle'}</small><div class="mbaf-grid"><div class="mbaf-cell"><small>Transfer IN</small><b class="mbaf-ok">${money(ins)}</b></div><div class="mbaf-cell"><small>Transfer OUT</small><b>${money(outs)}</b></div><div class="mbaf-cell"><small>Available linked balance</small><b>${money(available)}</b></div><div class="mbaf-cell"><small>Native balance (before linked transfers)</small><b>${money(s.nativeBalance)}</b></div></div>${!isShuttle?`<div class="mbaf-row"><label>Automatic Transfer <input type="checkbox" data-action="auto" ${s.auto?'checked':''}></label><button data-action="${s.closed?'reopen':'close'}" ${locked?'disabled':''}>${s.closed?'Reopen':'Close Finance'}</button></div>`:''}${locked?'<small>Outgoing already posted. Reverse before editing.</small>':`<label>Transfer amount (₹) <input class="mbaf-value" aria-label="Transfer amount" data-role="amount" type="text" inputmode="decimal" value="${amount?amount/100:''}"></label><div class="mbaf-row"><label>Round <select data-role="step"><option value="1000">₹10</option><option value="5000">₹50</option><option value="10000" selected>₹100</option><option value="50000">₹500</option><option value="100000">₹1,000</option></select></label><button data-action="round">Round down</button><button data-action="save">Save</button>${icon('clear','Clear draft')}${icon('delete','Delete draft')}</div><small>Retained after saved amount: ${money(Math.max(0,available-amount))}</small><button data-action="send" ${!isShuttle&&!s.closed?'disabled':''}>Transfer OUT</button>`}<details><summary>Transfer History (${history.length})</summary>${history.map(x=>{const incoming=((x.direction??'toShuttle')==='toShuttle')===isShuttle;return `<div class="mbaf-history mbaf-row"><div><b>${incoming?'IN':'OUT'} · ${money(x.amount)}</b><small>${e(x.status)} · Retained ${money(x.retainedAtTransfer??0)}</small><small>${e(x.id)}</small></div>${x.status==='posted'?icon('reverse','Reverse transfer',x.id):icon('archive','Archive reversed record',x.id)}</div>`}).join('')||'<small>No transfers yet.</small>'}</details>`:'<small>Loading linked ledger…</small>'}<div class="mbaf-status" role="status">${e(message)}</div>${retry?'<button data-action="retry">Retry last unconfirmed request</button>':''}</div>`;
  if(busy)el.querySelectorAll('button,input,select').forEach(x=>x.disabled=true);
 }
 async function load(){if(!el.isConnected||busy)return;busy=true;message='Loading…';render();try{if(isShuttle&&!list.length){list=(await client.list()).tournaments;if(!id)id=list[0]?.id}if(!id)throw Error('Select a tournament');state=await client.read(id);message='Linked balances refreshed'}catch(err){message=err.message}finally{busy=false;render()}}
 function readAmount(){return parseAmount(el.querySelector('[data-role=amount]').value)}
 async function send(command,success){
  busy=true;message='Saving…';render();const request={requestId:rid(),...command};retry={command:request,success,id};
  try{state=await client.command(id,request);message=success;retry=null;}catch(err){message=err.message+' · Refresh or retry the same request.'}finally{busy=false;render()}
 }
 async function event(ev){
  const b=ev.target.closest('[data-action]');if(!b||busy)return;
  const action=b.dataset.action;if(b.tagName==='SELECT'||b.tagName==='INPUT')return;
  ev.preventDefault();ev.stopPropagation();
  try{
   if(action==='refresh')return load();
   if(action==='retry'&&retry){busy=true;const r=retry;render();try{state=await client.command(r.id,r.command);message=r.success;retry=null}catch(err){message=err.message}finally{busy=false;render()}return}
   if(retry)throw Error('Retry or refresh the unconfirmed operation first');
   if(action==='save'||action==='round'){const amount=readAmount(),step=Number(el.querySelector('[data-role=step]').value);return send(action==='save'?{action:'saveDraft',amount}:{action:'roundDraft',amount,step},'Amount saved')}
   if(action==='clear'||action==='delete'){if(action==='delete'&&!confirm('Delete the draft only?'))return;return send({action:action==='clear'?'clear':'deleteDraft'},'Draft cleared')}
   if(action==='close'){if(state.auto&&(!state.draft||state.draft.amount!==readAmount()))throw Error('Save the transfer amount before automatic closing');if(!confirm('Confirm closing Finance'+(state.auto?' and transfer saved amount?':'?')))return;return send({action:'close'},'Finance closed')}
   if(action==='reopen')return send({action:'reopen'},'Finance reopened');
   if(action==='send'){const value=readAmount();if(state.draft?.amount!==value)throw Error('Save this exact amount before transferring');if(!confirm('Record '+money(value)+' transfer OUT?'))return;return send({action:isShuttle?'sendOut':'send'},'Transfer recorded in linked ledger')}
   if(action==='reverse'){const reason=prompt('Reason for reversing this linked transfer');if(!reason?.trim())return;return send({action:'reverse',id:b.dataset.id,reason},'Transfer reversed')}
   if(action==='archive'){if(!confirm('Archive the reversed record? History is retained.'))return;return send({action:'archive',id:b.dataset.id},'Archived')}
  }catch(err){message=err.message;render()}
 }
 el.addEventListener('click',event);
 el.addEventListener('change',ev=>{const a=ev.target.dataset.action;if(busy)return;if(a==='select'){if(retry){render();return}id=ev.target.value;state=null;load()}if(a==='auto'){if(retry){render();return}send({action:'auto',value:ev.target.checked},'Auto transfer setting saved')}});
 render();load();
}
