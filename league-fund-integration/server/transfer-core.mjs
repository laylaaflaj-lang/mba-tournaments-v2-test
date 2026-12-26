// Pure TEST transfer state machine; all amounts are integer paise.
// Production caller must authenticate Super Admin, derive both balances from
// their authoritative ledgers, and serialize commands in an atomic store.
const invariant=(v,m)=>{if(!v)throw Error(m)};
const amount=v=>Number.isSafeInteger(v)&&v>=0;
const active=(s,direction)=>s.entries.filter(e=>e.status==='posted'&&(e.direction??'toShuttle')===direction);
const sum=entries=>entries.reduce((n,e)=>n+e.amount,0);
export const ROUND_STEPS=[100,1000,5000,10000,50000,100000];
export function parseRupees(value){
  const str=String(value??'').trim().replace(/,/g,'');
  if(!/^\d+(\.\d{1,2})?$/.test(str))throw Error('Enter an amount with up to 2 decimal places');
  const [whole,decimal='']=str.split('.');
  const paise=Number(whole)*100+Number(decimal.padEnd(2,'0'));
  invariant(amount(paise)&&paise>0,'Enter a positive valid amount');
  return paise;
}
export function roundDown(balance,step){
  invariant(amount(balance)&&ROUND_STEPS.includes(step),'Choose a valid round-off increment');
  return Math.floor(balance/step)*step;
}
export function initialState(tournamentId,tournamentName){
  invariant(typeof tournamentId==='string'&&tournamentId.length>0,'Tournament ID required');
  return {tournamentId,tournamentName,auto:false,closed:false,draft:null,shuttleDraft:null,sequence:0,entries:[],audit:[]};
}
export function totals(state,finance){
  invariant(finance&&['collected','paidExpenses','unpaidBills'].every(k=>amount(finance[k])),'Verified integer-paise finance required');
  const sent=sum(active(state,'toShuttle')),received=sum(active(state,'toTournaments'));
  const balance=finance.collected-finance.paidExpenses;
  const shuttleBalance=Number.isSafeInteger(finance.shuttleBaseBalance)?finance.shuttleBaseBalance+sent-received:null;
  return {balance,active:sent,sent,received,available:Math.max(0,balance-finance.unpaidBills-sent+received),outstanding:finance.unpaidBills,shuttleBalance};
}
export function transition(previous,command,context){
  invariant(context?.superAdmin===true&&['tournaments','shuttle'].includes(context.app),'Super Admin only');
  invariant(typeof context.actor==='string'&&context.actor.length>0,'Verified actor required');
  const s=structuredClone(previous), {action}=command, isShuttle=context.app==='shuttle';
  const draftKey=isShuttle?'shuttleDraft':'draft', direction=isShuttle?'toTournaments':'toShuttle';
  const original=s.entries.find(e=>e.id===command.id);
  const finance=()=>totals(s,context.finance);
  const available=()=>isShuttle?finance().shuttleBalance:finance().available;
  function audit(action,id){s.audit.push({action,id:id??null,app:context.app,actor:context.actor,at:context.now});}
  function draft(value,note='',roundedTo=null){
    if(!isShuttle)invariant(!active(s,'toShuttle').length,'Reverse posted transfer before editing');
    invariant(amount(available())&&amount(value)&&value>0&&value<=available(),'Enter a valid available amount');
    s[draftKey]={amount:value,note:String(note??'').trim().slice(0,120),roundedTo};audit('saveDraft');
  }
  function post(dir){
    const outbound=dir==='toShuttle', key=outbound?'draft':'shuttleDraft';
    if(outbound){
      invariant(s.closed,'Close finance first');
      if(active(s,dir).length)return false;
      invariant(finance().outstanding===0,'Settle outstanding bills first');
    }else{
      invariant(typeof command.requestId==='string'&&command.requestId.length>0,'Unique transfer request required');
      // Retry of an already processed request never creates a second transfer,
      // even if the first was later reversed or archived.
      if(s.entries.some(e=>e.direction===dir&&e.requestId===command.requestId))return false;
      invariant(s[key],'Save the Shuttle outgoing amount first');
    }
    const cash=outbound?finance().available:finance().shuttleBalance;
    const value=s[key]?.amount??cash;
    invariant(amount(cash)&&amount(value)&&value>0&&value<=cash,'Amount exceeds verified available cash or is zero');
    const id=s.tournamentId+'-league-fund-'+(++s.sequence);
    s.entries.push({id,direction:dir,requestId:command.requestId??null,amount:value,retainedAtTransfer:cash-value,roundedTo:s[key]?.roundedTo??null,note:s[key]?.note??'',status:'posted',postedAt:context.now,source:'League Fund',tournamentName:s.tournamentName});
    s[key]=null;audit('transfer',id);return true;
  }
  if(isShuttle)invariant(['saveDraft','roundDraft','clear','deleteDraft','sendOut','reverse','archive'].includes(action),'Configure closing and auto mode from Tournaments');
  switch(action){
    case 'auto':invariant(typeof command.value==='boolean','Boolean required');s.auto=command.value;audit('auto');break;
    case 'saveDraft':draft(command.amount,command.note);break;
    case 'roundDraft':{
      const value=roundDown(command.amount??s[draftKey]?.amount??available(),command.step);
      draft(value,command.note,command.step);break;
    }
    case 'clear':s[draftKey]=null;audit('clearDraft');break;
    case 'deleteDraft':s[draftKey]=null;audit('deleteDraft');break;
    case 'close':{
      if(s.closed)break;
      const f=finance();invariant(f.outstanding===0,'Settle outstanding bills first');
      s.closed=true;audit('close');
      if(s.auto&&f.available>0)post('toShuttle');
      break;
    }
    case 'reopen':invariant(!active(s,'toShuttle').length,'Reverse posted transfer before reopening');s.closed=false;audit('reopen');break;
    case 'send':post('toShuttle');break;
    case 'sendOut':invariant(isShuttle,'Shuttle outgoing must originate in Shuttle');post('toTournaments');break;
    case 'reverse':{
      invariant(original,'Transfer not found');
      if(original.status==='reversed')break;
      invariant(original.status==='posted','Only posted transfers can be reversed');
      invariant(String(command.reason??'').trim().length>0,'Reversal reason required');
      const recipient=(original.direction??'toShuttle')==='toShuttle'?finance().shuttleBalance:finance().available;
      invariant(amount(recipient)&&recipient>=original.amount,'Recipient has insufficient verified balance to reverse this transfer');
      original.status='reversed';original.reversedAt=context.now;original.reversalReason=String(command.reason).trim().slice(0,180);audit('reverse',original.id);break;
    }
    case 'archive':invariant(original?.status==='reversed','Only reversed transfers can be archived');original.archived=true;audit('archive',original.id);break;
    default:throw Error('Unknown action');
  }
  return s;
}
export function shuttleIncome(state){
  return active(state,'toShuttle').map(e=>({id:e.id,t:3,n:'League Fund',a:e.amount,reference:e.tournamentName,transferId:e.id}));
}
export function shuttleMovements(state){
  return state.entries.filter(e=>e.status==='posted').map(e=>({id:e.id,direction:(e.direction??'toShuttle')==='toShuttle'?'IN':'OUT',amount:e.amount,reference:e.tournamentName,transferId:e.id}));
}
