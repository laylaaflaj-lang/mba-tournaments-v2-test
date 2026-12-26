// Pure transfer state machine for TEST and future server-side use.
// Amounts are integer paise. Call from a trusted, atomic store transaction.
// The caller MUST verify the app's Super Admin identity and independently
// derive finance from its authoritative ledger; never trust a client amount.
const invariant=(v,m)=>{if(!v)throw Error(m)};
const amount=v=>Number.isSafeInteger(v)&&v>=0;
export function initialState(tournamentId,tournamentName){
  invariant(typeof tournamentId==='string'&&tournamentId.length>0,'Tournament ID required');
  return {tournamentId,tournamentName,auto:false,closed:false,draft:null,sequence:0,entries:[],audit:[]};
}
export function totals(state,finance){
  invariant(finance&&['collected','paidExpenses','unpaidBills'].every(k=>amount(finance[k])),'Verified integer-paise finance required');
  const active=state.entries.filter(e=>e.status==='posted').reduce((n,e)=>n+e.amount,0);
  const balance=finance.collected-finance.paidExpenses;
  return {balance,active,available:Math.max(0,balance-finance.unpaidBills-active),outstanding:finance.unpaidBills};
}
export function transition(previous,command,context){
  invariant(context?.superAdmin===true&&['tournaments','shuttle'].includes(context.app),'Super Admin only');
  invariant(typeof context.actor==='string'&&context.actor.length>0,'Verified actor required');
  const s=structuredClone(previous), {action}=command;
  const original=s.entries.find(e=>e.id===command.id);
  const finance=()=>totals(s,context.finance);
  function audit(action,id){s.audit.push({action,id:id??null,app:context.app,actor:context.actor,at:context.now});}
  function post(){
    invariant(s.closed,'Close finance first');
    if(s.entries.some(e=>e.status==='posted'))return false;
    const f=finance();invariant(f.outstanding===0,'Settle outstanding bills first');
    const value=s.draft?.amount??f.available;
    invariant(amount(value)&&value>0&&value<=f.available,'Amount exceeds available cash or is zero');
    const id=s.tournamentId+'-league-fund-'+(++s.sequence);
    s.entries.push({id,amount:value,note:s.draft?.note??'',status:'posted',postedAt:context.now,source:'League Fund',tournamentName:s.tournamentName});
    s.draft=null;audit('transfer',id);return true;
  }
  if(context.app==='shuttle')invariant(['reverse','archive'].includes(action),'Configure and send from Tournaments');
  switch(action){
    case 'auto':invariant(typeof command.value==='boolean','Boolean required');s.auto=command.value;audit('auto');break;
    case 'saveDraft':{
      invariant(!s.entries.some(e=>e.status==='posted'),'Reverse posted transfer before editing');
      invariant(amount(command.amount)&&command.amount>0&&command.amount<=finance().available,'Enter a valid available amount');
      const note=String(command.note??'').trim().slice(0,120);
      s.draft={amount:command.amount,note};audit('saveDraft');break;
    }
    case 'clear':s.draft=null;audit('clearDraft');break;
    case 'deleteDraft':s.draft=null;audit('deleteDraft');break;
    case 'close': {
      if(s.closed)break;
      const f=finance();invariant(f.outstanding===0,'Settle outstanding bills first');
      s.closed=true;audit('close');
      if(s.auto&&f.available>0)post();
      break;
    }
    case 'reopen':invariant(!s.entries.some(e=>e.status==='posted'),'Reverse posted transfer before reopening');s.closed=false;audit('reopen');break;
    case 'send':post();break;
    case 'reverse':
      invariant(original,'Transfer not found');
      if(original.status==='reversed')break;
      invariant(original.status==='posted','Only posted transfers can be reversed');
      invariant(String(command.reason??'').trim().length>0,'Reversal reason required');
      original.status='reversed';original.reversedAt=context.now;original.reversalReason=String(command.reason).trim().slice(0,180);audit('reverse',original.id);break;
    case 'archive':
      invariant(original?.status==='reversed','Only reversed transfers can be archived');
      original.archived=true;audit('archive',original.id);break;
    default:throw Error('Unknown action');
  }
  return s;
}
export function shuttleIncome(state){
  return state.entries.filter(e=>e.status==='posted').map(e=>({id:e.id,t:3,n:'League Fund',a:e.amount,reference:e.tournamentName,transferId:e.id}));
}
