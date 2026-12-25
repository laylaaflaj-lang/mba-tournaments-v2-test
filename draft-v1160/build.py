from pathlib import Path
p=Path(__file__).parent
s=(p/'base.html').read_text()
assert s.count("const VERSION='11.59-test'")==1
s=s.replace('11.59','11.60')
s=s.replace('./guest-v1159-test.html','./guest-v1160-test.html')
s=s.replace('./manifest.webmanifest','./manifest-v1160-test.webmanifest')
s=s.replace('./mba-official-logo-v1129.svg','./mba-icon-192-v1129.png')
s=s.replace('MBA Production 11.28','MBA TEST 11.60')
s=s.replace('v11.52 TEST','v11.60 TEST')
s=s.replace('Production Firebase','TEST Firebase').replace('Production database','TEST database')
s=s.replace('Production app link','TEST app link').replace('Production App Link','TEST App Link')
s=s.replace('https://laylaaflaj-lang.github.io/mba-tournaments-v2-test/v1152-umpire-controls-test.html','https://laylaaflaj-lang.github.io/mba-tournaments-v2-test/v1160-draft-timing-test.html')
# Preserve the existing signed-in timing permissions and backend path.
a=s.index('function mba860Paint(){')
b=s.index('function mba860Watch(',a)
s=s[:a]+"""function mba860Paint(){
 for(const el of mba860Cards()){
  const row=mba860Rows.get(mba860Id(el)),val=row?.values||{},items=[];
  const allowed=f=>mba860Allowed.includes(f),time=f=>Number.isFinite(val[f])&&val[f]>0?mba860Clock(val[f]):'—';
  if(row&&allowed('startedAt'))items.push(['Start',time('startedAt'),'start']);
  if(row&&allowed('finishedAt'))items.push(['Finish',time('finishedAt'),'finish']);
  if(row&&allowed('timerBase')&&Number.isFinite(val.timerBase)&&val.timerBase>0)items.push(['Elapsed',mba860Duration(Date.now()+mba860ServerOffset-val.timerBase),'elapsed']);
  else if(row&&allowed('durationMs'))items.push(['Duration',Number.isFinite(val.durationMs)?mba860Duration(val.durationMs):'—','duration']);
  else if(row&&allowed('timerBase'))items.push(['Elapsed','—','elapsed']);
  let box=el.querySelector(':scope > .mba860-timing');
  if(!items.length){box?.remove();continue;}
  if(!box){box=document.createElement('div');box.className='mba860-timing';el.append(box);}
  box.replaceChildren(...items.map(([k,v,kind])=>{const a=document.createElement('span'),b=document.createElement('small'),c=document.createElement('b');a.dataset.timingKind=kind;b.textContent=k;c.textContent=v;a.append(b,c);return a;}));
 }
}
"""+s[b:]
css=(p/'draft.css').read_text()
assert s.count('</head>')==1
s=s.replace('</head>','<style id="mba1160-draft-css">\n'+css+'\n</style></head>',1)
insert=(p/'draft-core.js').read_text()+'\n'+(p/'draft-ui.js').read_text()+'\n'
needle='\nmbaV7InstallNavigation();\nmbaV71AddNavigationShortcuts();'
assert s.count(needle)==1
s=s.replace(needle,'\n'+insert+needle)
assert "projectId:'mba-tournaments-v2-test'" in s
assert "databaseURL:'https://mba-tournaments-v2-test-default-rtdb." in s
(p/'v1160-draft-timing-test.html').write_text(s)
start=s.index('<script type="module">')+len('<script type="module">')
end=s.index('</script>',start)
(p/'syntax-check.mjs').write_text(s[start:end])
