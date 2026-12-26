// Minimal DOM harness checks the module's render+handlers without Firebase.
import {readFileSync} from 'node:fs';
import {initialState,totals,transition,shuttleIncome} from './transfer-core.mjs';
import assert from 'node:assert/strict';
const nodes = new Map(),listeners={};
const node=id=>{
 if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',value:'',addEventListener:(type,cb)=>listeners[id+':'+type]=cb,querySelector:()=>({}),showModal(){}});
 return nodes.get(id);
};
globalThis.document={getElementById:node,addEventListener:(type,cb)=>listeners[type]=cb};
let script=readFileSync(new URL('./preview.html',import.meta.url),'utf8').split('<script type="module">')[1].split('</script>')[0].replace(/^\s*import[^\n]*\n/,'');
const inspect=new Function('initialState','totals','transition','shuttleIncome',script+'\nreturn ()=>state;')(initialState,totals,transition,shuttleIncome);
const click=(action,app,id)=>listeners.click({target:{closest:()=>({dataset:{action,app,id}})}});
const confirm=(reason='')=>{node('dialog').returnValue='confirm';node('reason').value=reason;listeners['dialog:close']()};
assert.match(node('tournament').innerHTML,/₹2,500/);
click('labels');assert.match(node('tournament').innerHTML,/Icons \+ text/);assert.match(node('tournament').innerHTML,/Save \/ edit draft<\/button>/);
click('close');confirm();click('send');confirm();
assert.match(node('shuttle').innerHTML,/\+₹2,500/);
const id=inspect().entries[0].id;click('reverse','shuttle',id);confirm('Test reverse');assert.match(node('shuttle').innerHTML,/No active League Fund income/);
click('reopen');click('auto');click('close');confirm();assert.match(node('shuttle').innerHTML,/\+₹2,500/);
assert.equal(inspect().entries.length,2);
console.log('PASS view harness: icons/labels, manual transfer, linked reversal, auto transfer');
