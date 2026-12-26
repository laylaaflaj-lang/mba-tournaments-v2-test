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
financeView=function(t){return mba1165OldFinance(t)+mba1165Panel(t)};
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
t=t.replace(marker,t_patch+'\n'+marker)
t=t.replace("const VERSION='11.63-test';","const VERSION='11.65-fund-integration-test';")
target.write_text(t)
print(target)
