const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {ref,set,get,update,serverTimestamp}=require('firebase/database');
const fs=require('node:fs'),a=require('node:assert/strict');
(async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-mba-timing',database:{rules:fs.readFileSync('emulator-rules.json','utf8')}});
 const db=id=>env.authenticatedContext(id,{firebase:{sign_in_provider:'password'}}).database();
 const owner=db('owner'),ump=db('ump'),other=db('other'),viewer=db('viewer'),guest=env.unauthenticatedContext().database();
 const base='v3/tournaments/t/results/m',time='v3/scoringTimingV1185/t/m',visibility='v3/scoringTimingVisibilityV1185/t/ump';
 const run='timing_test_abcde'; const initial={mode:'live',a:0,b:0,editorUid:'ump',participantA:'a',participantB:'b',timingRun:run,updatedAt:serverTimestamp(),undoA:false,undoB:false};
 const st={run,startedAt:serverTimestamp()};
 try{
  await env.withSecurityRulesDisabled(async c=>{await set(ref(c.database()),{v3:{access:{owner:{active:true,role:'super'},ump:{active:true,role:'umpire',permissions:{scoresWrite:true,umpireJump:true}},other:{active:true,role:'umpire',permissions:{scoresWrite:true}},viewer:{active:true,role:'viewer'}},tournamentAccess:{ump:{t:{view:true,edit:true}},other:{t:{view:true,edit:true}},viewer:{t:{view:true}}},tournaments:{t:{fixtures:{m:{a:'a',b:'b',stage:'league',umpireUid:'ump'}}}}}})});
  await assertFails(set(ref(ump,time),st));
  await assertFails(update(ref(other),{[base]:{...initial,editorUid:'other'},[time]:st}));
  await assertFails(update(ref(ump),{[base]:{...initial,a:1},[time]:st}));
  await assertSucceeds(update(ref(ump),{[base]:initial,[time]:st}));
  const started=(await get(ref(owner,time))).val().startedAt;a.ok(Number.isFinite(started));
  await assertFails(get(ref(ump,time)));
  await assertFails(get(ref(viewer,time)));
  await assertFails(get(ref(guest,time)));
  await assertFails(set(ref(ump,visibility),true));
  await assertSucceeds(set(ref(owner,visibility),true));
  await assertSucceeds(get(ref(ump,time)));
  await assertFails(get(ref(other,time)));
  await assertFails(update(ref(ump),{[base]:initial,[time]:st}));
  await assertSucceeds(update(ref(ump,base),{a:30,undoA:true}));
  await assertSucceeds(update(ref(ump,base),{b:29,undoB:true}));
  await assertFails(set(ref(ump,time+'/finishedAt'),serverTimestamp()));
  await assertFails(update(ref(ump),{[base]:{a:31,b:29,participantA:'a',participantB:'b',timingRun:run},[time+'/finishedAt']:serverTimestamp()}));
  const final={a:30,b:29,participantA:'a',participantB:'b',timingRun:run};
  await assertSucceeds(update(ref(ump),{[base]:final,[time+'/finishedAt']:serverTimestamp()}));
  const v=(await get(ref(ump,time))).val();a.equal(v.startedAt,started);a.ok(v.finishedAt>=started);
  await assertFails(set(ref(ump,time+'/finishedAt'),serverTimestamp()));
  await assertSucceeds(set(ref(owner,visibility),false));
  await assertFails(get(ref(ump,time)));
  await assertFails(set(ref(owner,time),null));
  console.log('PASS: isolated emulator timing start, atomic finish, clock immutability, owner visibility, default hidden, viewer/guest denial, assigned scorer restriction');
 }finally{await env.cleanup()}
})().catch(e=>{console.error(e);process.exit(1)})
