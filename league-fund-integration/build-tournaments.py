"""Build the protected TEST candidate from the verified 11.63 source."""
from pathlib import Path
import shutil, sys
HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
source=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'v1163-fixed-team-fixtures-test.html'
target=Path(sys.argv[2]) if len(sys.argv)>2 else ROOT/'v1165-linked-fund-test.html'
t=source.read_text()
marker='mbaV7InstallNavigation();\nmbaV71AddNavigationShortcuts();'
assert t.count(marker)==1
assert "const VERSION='11.63-test';" in t
t_patch="""/* MBA League Fund: protected TEST integration; no production fallback */
const mba1165OldFinance=financeView,mba1165OldAccess=accessView;
function mba1165Panel(t){return isSuper()&&t?'<section class="card"><h2>League Fund Transfer</h2><div data-mbaf-test-panel data-mbaf-tournament="'+esc(t.id)+'"></div></section>':''}
financeView=function(t){return mba1165OldFinance(t)+mba1165Panel(t)+mba1165StatementPanel(t)};
accessView=function(){return mba1165OldAccess()+mba1165Panel(active())};
const mba1165OldRender=render;
render=function(){
 mba1165OldRender();
 if(!isSuper()||!authUser)return;
 for(const target of document.querySelectorAll('[data-mbaf-test-panel]:not([data-mbaf-mounted])')){
  target.dataset.mbafMounted='loading';
  import('./league-fund-integration/client/fund-panel.mjs').then(({mountFundPanel})=>{
   if(!target.isConnected||!isSuper()||!authUser||active()?.id!==target.dataset.mbafTournament)return;
   delete target.dataset.mbafMounted;
   mountFundPanel(target,{app:'tournaments',tournamentId:target.dataset.mbafTournament,
    enabled:globalThis.MBA_LEAGUE_FUND_TEST_BRIDGE===true&&firebaseConfig.projectId==='mba-tournaments-v2-test',
    token:()=>{if(!isSuper()||!authUser)throw Error('Super Admin required');return authUser.getIdToken()}
   });
  }).catch(()=>{target.textContent='Fund Transfer bridge unavailable.'});
 }
};
"""
t_patch+="\n/* MBA 11.65 native linked statement: explicit TEST-only, read-only projection */\nconst mba1165Enabled=()=>globalThis.MBA_LEAGUE_FUND_TEST_BRIDGE===true&&firebaseConfig.projectId==='mba-tournaments-v2-test';\nfunction mba1165Guard(t,uid){\n return mba1165Enabled()&&!!uid&&authUser?.uid===uid&&active()?.id===t.id&&isSuper()&&canFullFinance()&&!mba763Denied()&&!mbaV75LiveRequested()&&financeFor===t.id&&['config','overrides','payments','expenses','transfers'].every(k=>mba795FinanceLoaded.has(k));\n}\nasync function mba1165Read(t){\n const uid=authUser?.uid;need(mba1165Guard(t,uid),'Full TEST finance records and Super Admin required.');\n const [{createFundClient},project]=await Promise.all([import('./league-fund-integration/client/fund-panel.mjs'),import('./league-fund-integration/client/native-statement.mjs')]);\n need(mba1165Guard(t,uid),'Finance access changed.');\n const client=createFundClient({app:'tournaments',token:()=>{need(mba1165Guard(t,uid),'Finance access changed.');return authUser.getIdToken()}});\n const state=await client.read(t.id);\n need(mba1165Guard(t,uid),'Finance access changed.');\n const f=financeTotals(t);\n const statement=project.projectLinkedStatement({state,tournamentId:t.id,nativeBalance:project.toPaise(f.cashBalance),nativeOutstanding:project.toPaise(f.unpaidBills)});\n return {t,uid,project,statement};\n}\nfunction mba1165StatementPanel(t){return mba1165Enabled()&&isSuper()&&canFullFinance()&&t?'<section class=\"card\" data-mba1165-statement><h2>League Fund · Linked Finance Statement (TEST)</h2><p class=\"helper\">Existing finance totals show native collections and expenses before linked transfers. Refresh for the reconciled balance. Reversed transfers do not affect cash.</p><button type=\"button\" class=\"btn\" data-mba1165-refresh>Refresh linked statement</button><div data-mba1165-content role=\"status\"></div></section>':'';}\ndocument.addEventListener('click',e=>{\n const b=e.target.closest('[data-mba1165-refresh]');if(!b)return;\n const t=active(),out=b.closest('[data-mba1165-statement]').querySelector('[data-mba1165-content]');b.disabled=true;out.textContent='Rechecking linked TEST ledger…';\n (async()=>{const q=await mba1165Read(t);if(!out.isConnected||!mba1165Guard(t,q.uid))return;\n const rows=q.project.statementSummary(q.statement),history=q.project.statementRows(q.statement);\n out.innerHTML='<div class=\"scroll\"><table><thead><tr><th>Particulars</th><th>Amount</th></tr></thead><tbody>'+rows.map(([name,value])=>'<tr><td>'+esc(name)+'</td><td>'+esc(money(value))+'</td></tr>').join('')+'</tbody></table></div><div class=\"scroll\"><table><thead><tr><th>Date</th><th>Transfer ID</th><th>IN/OUT</th><th>Amount</th><th>Status</th></tr></thead><tbody>'+history.map(r=>'<tr>'+r.map((v,i)=>'<td>'+esc(i===3?money(v):v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';\n })().catch(()=>{if(out.isConnected)out.textContent='Linked statement unavailable or does not reconcile. No amounts exported.';}).finally(()=>{b.disabled=false});\n},true);\nconst mba1165NativePages=mba803FinancePages,mba1165NativeRows=mba805ExcelRows,mba1165NativeExport=mba793Export;\nlet mba1165ExportContext=null,mba1165Preparing=false;\nfunction mba1165ReportContext(t){\n const q=mba1165ExportContext;need(q&&q.t.id===t.id&&mba1165Guard(t,q.uid),'Linked statement not verified.');\n const f=financeTotals(t);need(q.project.toPaise(f.cashBalance)===q.statement.nativeBalance&&q.project.toPaise(f.unpaidBills)===q.statement.nativeOutstanding,'Native finance changed; refresh and export again.');\n return q;\n}\nmba803FinancePages=function(t,orient){\n const native=mba1165NativePages(t,orient);\n if(!mba1165Enabled()||!isSuper())return native;\n const q=mba1165ReportContext(t),s=q.statement,summary=q.project.statementSummary(s).map(([k,v])=>[k,money(v)]),history=q.project.statementRows(s).map(r=>r.map((v,i)=>i===3?money(v):v));\n return native.concat(mbaV34RasterReport(['Particulars','Amount'],summary,t.name,'League Fund · Reconciled cash (TEST) · preceding statement is native only',orient),mbaV34RasterReport(['Date','Transfer ID','IN/OUT','Amount','Status'],history,t.name,'League Fund · Transfer History (TEST)',orient));\n};\nmba805ExcelRows=function(t,kind){\n const native=mba1165NativeRows(t,kind);\n if(kind!=='payment-overall'||!mba1165Enabled()||!isSuper())return native;\n const q=mba1165ReportContext(t);\n return native.concat([[],['League Fund · Reconciled cash (TEST) · preceding statement is native only'],['Particulars','Amount'],...q.project.statementSummary(q.statement),[],['Date','Transfer ID','IN/OUT','Amount','Status'],...q.project.statementRows(q.statement)]);\n};\nmba793Export=async function(b){\n if(b.dataset.mba793Export!=='payment-overall'||!mba1165Enabled()||!isSuper())return mba1165NativeExport(b);\n need(!mba1165Preparing&&!mba784Busy,'Report already being prepared.');\n const t=active();need(t&&canPrint(),'Report access required.');mba1165Preparing=true;b.disabled=true;\n try{mba1165ExportContext=await mba1165Read(t);need(canPrint()&&mba1165Guard(t,mba1165ExportContext.uid),'Report access changed.');return await mba1165NativeExport(b);}\n finally{mba1165ExportContext=null;mba1165Preparing=false;b.disabled=false}\n};\n"
# Preserve the existing renderer, adding an explicit orientation only for supplemental pages.
old="function mbaV34RasterReport(head,rows,title,subtitle){"
assert t.count(old)==1
t=t.replace(old,"function mbaV34RasterReport(head,rows,title,subtitle,orientOverride){")
old="const orient=mbaPrintPaper(),[w,h]=mbaV34Widths[orient],gap=0"
assert t.count(old)==1
t=t.replace(old,"const orient=orientOverride||mbaPrintPaper(),[w,h]=mbaV34Widths[orient],gap=0")
old="(kind!=='payment-overall'||canFullFinance());"
assert t.count(old)==1
t=t.replace(old,"(kind!=='payment-overall'||canFullFinance())&&(!mba1165ExportContext||mba1165Guard(t,uid));")
t=t.replace(marker,t_patch+'\n'+marker)
t=t.replace("const VERSION='11.63-test';","const VERSION='11.65-fund-integration-test';")
target.write_text(t)
print(target)

