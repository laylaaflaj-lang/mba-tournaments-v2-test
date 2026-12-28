/* V11.87: non-Super active workspace never falls back to archived records.
   Legacy direct historical grants remain intact. Current score permission remains separate. */
function mba1187WorkspaceList(list,superUser,archived){return superUser?list:list.filter(t=>!archived(t));}
function mba1187WorkspacePool(list,scopes,staff,manual){const assigned=list.filter(t=>scopes[t.id]?.edit===true);return staff&&!manual&&assigned.length?assigned:list;}
function mba1187AccountStamp(id){
 return JSON.stringify(mba761Canonical({record:accessList[id]||null,scopes:accessScopesByUid[id]||{},active:store.tournaments.filter(t=>!mba862Completed(t)).map(t=>t.id).sort()}));
}
function mba1187DraftRead(){
 if(!isSuper()||page!=='access'||mba793AccessTab!=='users'||!mba862OpenUser)return null;
 const f=[...document.querySelectorAll('#view form[data-mba792-user][data-mba809-dirty="yes"]')].find(x=>x.dataset.mba792User===mba862OpenUser);if(!f)return null;
 const id=f.dataset.mba792User,stamp=f.dataset.mba1187Baseline;if(!stamp||stamp!==mba1187AccountStamp(id))return null;
 const fields=[...f.querySelectorAll('input[type=checkbox][name]')].map(x=>({name:x.name,value:x.value,checked:x.checked}));return {id,stamp,owner:authUser.uid,role:f.querySelector('select[name=role]')?.value||'',fields};
}
function mba1187DraftRestore(d){
 if(!isSuper()||page!=='access'||mba793AccessTab!=='users'||!mba862OpenUser)return;
 const f=[...document.querySelectorAll('#view form[data-mba792-user]')].find(x=>x.dataset.mba792User===mba862OpenUser);if(!f)return;
 const id=f.dataset.mba792User;f.dataset.mba1187Baseline=mba1187AccountStamp(id);
 if(!d||authUser.uid!==d.owner||d.id!==id||d.stamp!==f.dataset.mba1187Baseline)return;
 const select=f.querySelector('select[name=role]');if(select&&[...select.options].some(o=>o.value===d.role))select.value=d.role;
 for(const x of f.querySelectorAll('input[type=checkbox][name]')){const field=d.fields.find(y=>y.name===x.name&&y.value===x.value);if(field)x.checked=field.checked;}
 mba861FormSync(f);f.dataset.mba809Dirty='yes';
 if(!f.querySelector('.mba1187-unsaved')){const note=document.createElement('small');note.className='mba1187-unsaved';note.setAttribute('role','status');note.textContent='Unsaved changes · tap Save';f.querySelector('button[type=submit]')?.before(note);}
}
const mba1187BeforeRender=render;
render=function(){
 const d=mba1187DraftRead(),u=mbaUmpire;
 if(u&&authUser&&!isSuper()&&(!active()||active().id!==u.tournamentId||!editScope(u.tournamentId))){u.mba770Invalidated=true;mbaUmpire=null;mbaRenderUmpire();}
 mba1187BeforeRender();mba1187DraftRestore(d);
};
document.addEventListener('input',e=>{const f=e.target.closest?.('form[data-mba792-user]');if(!f||!isSuper()||page!=='access'||!e.target.name||f.querySelector('.mba1187-unsaved'))return;const note=document.createElement('small');note.className='mba1187-unsaved';note.setAttribute('role','status');note.textContent='Unsaved changes · tap Save';f.querySelector('button[type=submit]')?.before(note);},false);
/* Mobile score arrangement only: no changes to match rules, data, or handlers. */
function mba1187GridCols(n){if(n===21)return 7;if(n===30)return 6;if(n===31)return 7;if(n>=25)return 7;if(n>=18)return 6;return Math.min(7,Math.max(4,n));}
function mba1187ScoreLayout(){
 const root=document.getElementById('mba-umpire-overlay');if(!root||root.hidden)return;
 for(const grid of root.querySelectorAll('.mba-point-grid')){const n=grid.querySelectorAll('button[data-mba-check]').length;grid.style.setProperty('--mba1187-cols',String(mba1187GridCols(n)));grid.dataset.mba1187Count=String(n);}
}
const mba1187RenderScoreBefore=mbaRenderUmpire;mbaRenderUmpire=function(){mba1187RenderScoreBefore();mba1187ScoreLayout();};
const mba1187Style=document.createElement('style');mba1187Style.textContent=`
.mba1187-unsaved{display:block;margin:4px 0;color:#885b06;font-weight:700}
#mba-umpire-overlay .mba-umpire-head{display:grid!important;grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"title close" "owner owner" "rules rules";gap:4px 8px!important;align-items:center!important;padding:8px!important}
#mba-umpire-overlay .mba-umpire-head>div:first-child{display:contents}
#mba-umpire-overlay .mba-umpire-head h2{grid-area:title;font-size:16px!important;line-height:1.22!important;margin:0!important;overflow-wrap:anywhere}
#mba-umpire-overlay #mba-umpire-close{grid-area:close;min-height:40px!important;white-space:nowrap!important;margin:0!important}
#mba-umpire-overlay .mba809-scoring-owner{grid-area:owner;justify-self:start;max-width:100%;font-size:11px!important;line-height:1.2;padding:4px 7px!important}
#mba-umpire-overlay .mba-umpire-head p{grid-area:rules;margin:0!important;line-height:1.2;font-size:11px!important;overflow-wrap:anywhere}
#mba-umpire-overlay .mba1185-scorebar{display:flex;flex-direction:column;align-items:center;gap:4px;padding:4px 2px!important}
#mba-umpire-overlay .mba1185-scorebar:has(#mba1185-clock[hidden]):not(:has(button)){display:none}
#mba-umpire-overlay #mba1185-start{width:min(100%,220px);min-height:42px}
#mba-umpire-overlay #mba1185-clock:not([hidden]),.mba1185-cardclock{width:100%;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px!important}
#mba-umpire-overlay #mba1185-clock:has(span:nth-child(3)),.mba1185-cardclock:has(span:nth-child(3)){grid-template-columns:repeat(3,minmax(0,1fr))}
#mba-umpire-overlay #mba1185-clock span,.mba1185-cardclock span{min-width:0!important;line-height:1.25!important;align-items:center;white-space:normal;overflow-wrap:anywhere}
#mba-umpire-overlay #mba1185-clock b,.mba1185-cardclock b{font-size:12px!important}
@media(max-width:600px){
 #mba-umpire-overlay .mba-point-team{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 8px;padding:7px!important;align-items:center}
 #mba-umpire-overlay .mba-point-team h4{grid-column:1;margin:0!important;text-align:left;font-size:13px!important}
 #mba-umpire-overlay .mba-point-score{grid-column:2;font-size:29px!important;line-height:1.1;min-width:44px;text-align:right}
 #mba-umpire-overlay .mba-point-actions{grid-column:1/-1;margin:2px 0!important;gap:5px!important}
 #mba-umpire-overlay .mba-point-actions .btn{flex:1;max-width:175px;min-height:42px!important}
 #mba-umpire-overlay .mba-point-grid{grid-column:1/-1;grid-template-columns:repeat(var(--mba1187-cols,7),minmax(0,1fr));gap:3px!important}
 #mba-umpire-overlay .mba-point{min-height:42px!important;padding:3px 0!important;font-size:12px!important}
 #mba-umpire-overlay .mba-umpire-footer{margin-top:8px!important;gap:5px!important}
 #mba-umpire-overlay .mba-umpire-footer .helper{margin:0!important;font-size:11px;line-height:1.25}
}
@media(min-width:400px) and (max-width:600px){#mba-umpire-overlay .mba-point-grid[data-mba1187-count="31"]{grid-template-columns:repeat(8,minmax(0,1fr))}}
`;document.head.append(mba1187Style);
