// Read-only projection of the authenticated TEST bridge's committed rows.
// Neither this module nor the UI can create, approve or alter a transfer.
const check=(v,m)=>{if(!v)throw Error(m)};
const integer=v=>Number.isSafeInteger(v);
export function toPaise(rupees){
 const n=Number(rupees),p=Math.round(n*100);
 check(Number.isFinite(n)&&integer(p)&&Math.abs(n*100-p)<.000001,'Invalid native finance amount');
 return p;
}
const sum=(a,b)=>{const n=a+b;check(integer(n),'Unsafe financial total');return n};
export const rupees=p=>p/100;
export function projectLinkedStatement({state,tournamentId,nativeBalance,nativeOutstanding}){
 check(state?.testOnly===true&&state.tournamentId===tournamentId,'Incorrect TEST tournament');
 check(integer(nativeBalance)&&integer(nativeOutstanding)&&nativeOutstanding>=0,'Invalid native totals');
 check(state.nativeBalance===nativeBalance&&state.total?.balance===nativeBalance&&state.total?.outstanding===nativeOutstanding,'Native and linked balances differ; refresh before exporting');
 check(Array.isArray(state.entries),'Missing transfer history');
 let incoming=0,outgoing=0;const seen=new Set(),rows=[];
 for(const x of state.entries){
  check(typeof x.id==='string'&&/^[\w-]{1,160}$/.test(x.id)&&!seen.has(x.id),'Invalid or duplicated transfer ID');seen.add(x.id);
  check(['posted','reversed'].includes(x.status)&&['toShuttle','toTournaments'].includes(x.direction)&&integer(x.amount)&&x.amount>0&&integer(x.postedAt)&&x.postedAt>0,'Invalid transfer row');
  if(x.status==='reversed')check(integer(x.reversedAt)&&x.reversedAt>=x.postedAt,'Invalid reversal');
  const direction=x.direction==='toTournaments'?'IN':'OUT';
  if(x.status==='posted'){if(direction==='IN')incoming=sum(incoming,x.amount);else outgoing=sum(outgoing,x.amount)}
  rows.push({id:x.id,direction,amount:x.amount,status:x.status,postedAt:x.postedAt,reversedAt:x.reversedAt??null});
 }
 const balance=sum(sum(nativeBalance,incoming),-outgoing),available=Math.max(0,sum(balance,-nativeOutstanding));
 check(state.total.sent===outgoing&&state.total.received===incoming&&state.total.available===available,'Linked ledger totals do not reconcile');
 return {nativeBalance,nativeOutstanding,incoming,outgoing,balance,available,rows};
}
const date=n=>new Date(n).toISOString().slice(0,10);
export const statementSummary=p=>[['Native cash before linked transfers',rupees(p.nativeBalance)],['League Fund IN',rupees(p.incoming)],['League Fund OUT',rupees(p.outgoing)],['Net cash after linked transfers',rupees(p.balance)],['Outstanding bills / planned prizes',rupees(p.nativeOutstanding)],['Available after commitments',rupees(p.available)]];
export const statementRows=p=>p.rows.map(r=>[date(r.postedAt),r.id,r.direction,rupees(r.amount),r.status==='posted'?'Posted':'Reversed '+date(r.reversedAt)]);

