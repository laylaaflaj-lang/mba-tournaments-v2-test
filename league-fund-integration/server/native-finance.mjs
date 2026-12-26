// Read native ledger schemas without copying player names or auth details.
// Tournament native amounts are rupees; Shuttle ledger amounts are paise.
const vals=x=>Object.values(x||{});
const check=(v,m)=>{if(!v)throw Error(m)};
function rupee(v){check(v!==null&&v!==undefined&&v!=='','Missing amount');const n=Number(v);check(Number.isFinite(n)&&n>=0&&Number.isSafeInteger(Math.round(n*100))&&Math.abs(n*100-Math.round(n*100))<1e-5,'Invalid native rupee amount');return Math.round(n*100)}
function paise(n){check(Number.isSafeInteger(n),'Invalid native paise amount');return n}
export function nativeTournament(ledger){
 check(ledger&&typeof ledger==='object','Tournament finance not loaded');
 const payments=vals(ledger.payments);
 const expenses=Object.entries(ledger.expenses||{}).map(([id,row])=>({...row,id}));
 const voided=new Set(expenses.filter(e=>e.reversalOf).map(e=>e.reversalOf));
 const effective=expenses.filter(e=>!e.reversalOf&&!voided.has(e.id));
 const settled=new Set(effective.filter(e=>e.status==='paid'&&e.settledDueId).map(e=>e.settledDueId));
 check(effective.every(e=>e.status==='paid'||e.status==='due'),'Unknown expense status');
 return {
  collected:payments.reduce((n,r)=>n+rupee(r.amount)*(r.kind==='refund'?-1:1),0),
  paidExpenses:effective.filter(e=>e.status==='paid').reduce((n,e)=>n+rupee(e.amount),0),
  unpaidBills:effective.filter(e=>e.status==='due'&&!settled.has(e.id)).reduce((n,e)=>n+rupee(e.amount),0)
 };
}
export function nativeShuttle(ledger){
 check(ledger?.book,'Shuttle ledger not loaded');
 return paise(ledger.book.cash??0)+vals(ledger.items).reduce((n,r)=>n+paise(r.a),0);
}
