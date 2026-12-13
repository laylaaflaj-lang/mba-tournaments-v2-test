'use strict';
// TEST only. Deploy only after merged Rules and emulator tests are reviewed.
const {onValueWritten}=require('firebase-functions/v2/database');
const {transition,project}=require('./timing-core');
exports.mbaTestMatchTiming=onValueWritten({
 ref:'/v3/tournaments/{tid}/results/{mid}',
 instance:'mba-tournaments-v2-test-default-rtdb',
 region:'asia-southeast1',
 retry:true
},async event=>{
 const {tid,mid}=event.params;
 const kind=transition(event.data.before.val(),event.data.after.val());
 if(!kind)return;
 const at=Date.parse(event.time);
 if(!Number.isSafeInteger(at)||at<=0)throw Error('Server event timestamp unavailable');
 const id=Buffer.from(event.id).toString('base64url');
 const dest=event.data.after.ref.root.child('v3/matchTimingV1156').child(tid).child(mid);
 await dest.transaction(current=>{
  const events={...(current?.events||{}),[id]:{kind,at}};
  return {events,...project(events)};
 });
});
