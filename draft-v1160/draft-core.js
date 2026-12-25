/* MBA TEST 11.60 — draft players; pure roster and import operations. */
const mba1160Norm=s=>String(s??'').trim().replace(/\s+/g,' ').normalize('NFKC').toLocaleLowerCase();
const mba1160Name=s=>String(s??'').trim().replace(/\s+/g,' ');
const mba1160ValidName=s=>typeof s==='string'&&s.length>0&&s.length<=80&&!/[\u0000-\u001f\u007f]/.test(s);
const mba1160Map=d=>d&&typeof d==='object'&&!Array.isArray(d)?d:{};
const mba1160Players=t=>mba1160Map(t.mbaLeague?.players);
const mba1160DraftRows=(draft,t)=>Object.values(mba1160Map(draft)).filter(p=>p&&p.id&&mba1160ValidName(p.name)&&!Object.hasOwn(mba1160Players(t),p.id)).sort((a,b)=>(a.createdAt||0)-(b.createdAt||0)||a.id.localeCompare(b.id));
const mba1160Rows=(t,draft)=>[...Object.values(mba1160Players(t)).map(p=>({...p,status:'confirmed'})),...mba1160DraftRows(draft,t).map(p=>({...p,status:p.claim?'pending':'draft',pool:p.claim?.pool||''}))];
function mba1160SourceNames(src){
 // Confirmed names only. Do not import draft names, categories, IDs, teams, fees or scores.
 if(src.mbaLeague?.version===1)return Object.values(mba1160Players(src)).map(p=>p.name);
 const activeIds=new Set((src.categories||[]).flatMap(c=>(c.entrants||[]).filter(e=>!e.reentryPending&&(!e.registrationStatus||e.registrationStatus==='active')).flatMap(e=>e.playerIds||[])));
 const registeredIds=new Set((src.categories||[]).flatMap(c=>(c.entrants||[]).flatMap(e=>e.playerIds||[])));
 return (src.teams||[]).flatMap(t=>(t.players||[]).filter(p=>activeIds.has(p.id)||!registeredIds.has(p.id)).map(p=>p.name));
}
function mba1160Import(t,draft,names,createId,now){
 const next={...mba1160Map(draft)},seen=new Set(mba1160Rows(t,draft).map(p=>mba1160Norm(p.name)));let added=0,skipped=0,invalid=0;
 for(const raw of names){const name=mba1160Name(raw);if(!mba1160ValidName(name)){invalid++;continue;}const n=mba1160Norm(name);if(seen.has(n)){skipped++;continue;}
  const id=createId();need(!next[id]&&!mba1160Players(t)[id],'Player ID collision. Retry.');next[id]={id,name,createdAt:now};seen.add(n);added++;
 }
 return {next,added,skipped,invalid};
}
function mba1160AssertName(t,draft,name,id=''){
 need(mba1160ValidName(name),'Enter a valid player name (1–80 characters).');
 need(!mba1160Rows(t,draft).some(p=>p.id!==id&&mba1160Norm(p.name)===mba1160Norm(name)),'Duplicate player name.');
}
function mba1160PoolSafe(t,pool){
 const k=mba776Keys(t).find(k=>k.includes(pool));
 need(k&&mba797Pools(t).includes(pool),'Category no longer exists. Select a current category.');
 need(!t.mbaLeague.locked?.[k]&&!mba776Pairs(t,k).length&&!mba776Matches(t,k).length,'Category '+pool+' already has a draw or fixtures. Use the existing draw management controls first.');
 need(!t.mbaLeague.overallTie,'Overall tie-break is active.');
 return k;
}
// Mutates only roster/archived/assignment data; never deletes matches, results or finance.
function mba1160ApplyRoster(t,claims,moves){
 const roster=t.mbaLeague.players=t.mbaLeague.players||{};
 for(const p of claims){
  if(roster[p.id])continue; // Stable ID makes retries idempotent, regardless of later confirmed edits.
  need(p.claim&&mba1160ValidName(p.name),'Draft promotion was not reserved.');
  mba1160AssertName(t,{},p.name,p.id);mba1160PoolSafe(t,p.claim.pool);
  roster[p.id]={id:p.id,name:p.name,pool:p.claim.pool,club:''};
 }
 for(const m of moves){
  const p=roster[m.id];need(p&&p.pool===m.from&&p.name===m.name,'Player changed online. Review and retry.');
  if(m.pool===p.pool)continue;
  need(!t.mbaLeague.teamLeague,'Unlock team assignments before moving players.');
  mba1160PoolSafe(t,p.pool);mba1160PoolSafe(t,m.pool);
  p.pool=m.pool;
 }
}
function mba1160RenameConfirmed(t,id,oldName,name){
 const p=mba1160Players(t)[id];need(p&&p.name===oldName,'Player changed online. Review and retry.');mba1160AssertName(t,{},name,id);p.name=name;
 for(const team of t.teams||[]){if(!(team.players||[]).some(q=>q.id===id))continue;for(const q of team.players)if(q.id===id)q.name=name;if(!team.mbaLeagueCustomName)team.name=team.players.map(q=>q.name).join(' & ');}
}
function mba1160DeleteConfirmed(t,id,oldName){
 const p=mba1160Players(t)[id];need(p&&p.name===oldName,'Player changed online. Review and retry.');mba1160PoolSafe(t,p.pool);
 need(!t.mbaLeague.teamLeague,'Unlock team assignments before deleting players.');
 t.mbaLeague.archived=t.mbaLeague.archived||{};t.mbaLeague.archived[id]={...p,archivedAt:Date.now()};delete t.mbaLeague.players[id];
 if(t.mbaLeague.rosterAssignments)delete t.mbaLeague.rosterAssignments[id];
}
