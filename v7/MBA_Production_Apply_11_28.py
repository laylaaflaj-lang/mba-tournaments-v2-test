#!/usr/bin/env python3
"""MBA production V11.28: reviewed rules delta and narrowly scoped real-league setup.
No TEST writes, no Sigma writes, no bulk restore, no copying account/finance history.
Run only from your authorized Google Cloud Shell. All backups remain private.
"""
import copy, datetime, hashlib, json, os, pathlib, re, subprocess, sys, urllib.request, urllib.error
os.umask(0o077)
PROD='https://mba-tournaments-production-default-rtdb.asia-southeast1.firebasedatabase.app'
TEST='https://mba-tournaments-v2-test-default-rtdb.asia-southeast1.firebasedatabase.app'
PROD_HASH='55da7dcd4207998fa0c1a959f6b3d7ca8a9704e76d31264d7578f979453eccb1'
TEST_HASH='9495d9170e0270542345f6f694b19fff058e1a9692bf68a471d299af58e4e262'
EVENT_NAME='5th MBA League'
EVENT_DATE='2026-12-13'
RULE_PATHS=[
 'v3/access/$uid/.validate',
 'v3/accessRequests/$uid/.write',
 'v3/appControl',
 'v3/tournaments/$tid/fixtures/$matchId/.write',
 'v3/tournaments/$tid/results/$matchId/.write',
 'v3/tournaments/$tid/results/$matchId/undoA',
 'v3/tournaments/$tid/results/$matchId/undoB',
 'v3/userActivity'
]
WRITES=[]
def require(ok,message):
    if not ok: raise RuntimeError(message)
def obj(x): return x if isinstance(x,dict) else {}
def vals(x): return list(x.values()) if isinstance(x,dict) else [v for v in x if v is not None] if isinstance(x,list) else []
def digest(x):
    return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()).hexdigest()
def getpath(x,path):
    for k in path.split('/'): x=obj(x).get(k)
    return x
def putpath(x,path,value):
    keys=path.split('/')
    for k in keys[:-1]:x=x.setdefault(k,{})
    x[keys[-1]]=copy.deepcopy(value)
def normalized_db(x):
    # RTDB omits null/empty nodes and can return numeric-key collections as arrays.
    if isinstance(x,(dict,list)):
        items=x.items() if isinstance(x,dict) else enumerate(x)
        result={}
        for k,v in items:
            value=normalized_db(v)
            if value is not None:result[str(k)]=value
        return result or None
    return x
def norm(s):return re.sub(r'[^a-z0-9]','',str(s).lower())
def save(path,x):
    tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(x,ensure_ascii=False,indent=2),encoding='utf-8')
    tmp.replace(path)
def build_rules(prod,test):
    require(digest(test)==TEST_HASH,'TEST rules have changed since review.')
    # Build from the reviewed live production rules, not a TEST replacement.
    require(digest(prod)==PROD_HASH,'Production rules have changed since review; no rules will be overwritten.')
    candidate=copy.deepcopy(prod)
    for path in RULE_PATHS:
        value=getpath(test['rules'],path)
        require(value is not None,'Missing reviewed TEST rule: '+path)
        putpath(candidate['rules'],path,value)
    root=candidate['rules']
    sup=root['v3']['access']['.read']
    account="root.child('v3').child('access').child(auth.uid)"
    status=account+".child('mbaStatus').val()"
    blocked="("+status+" === 'revoked' || "+status+" === 'dismissed')"
    gate="(auth != null && (("+sup+") || !"+blocked+"))"
    # UI hiding alone is not security: deny revoked/dismissed accounts public reads.
    for path in ['v3/tournaments/$tid/.read','v3/publicTournaments/.read','v3/announcements/.read','v3/noticeVisibility/.read','v3/galleryCatalog/$tid/.read','v3/posters/$tid/$posterId/.read']:
        old=getpath(root,path)
        require(isinstance(old,str),'Unexpected read rule: '+path)
        putpath(root,path,'('+old+') && '+gate)
    path='v3/accessRequests/$uid/.write'
    old=getpath(root,path)
    putpath(root,path,'('+old+') && (!newData.exists() || (!'+blocked+' || '+account+".child('mbaAllowRerequest').val() !== false))")
    # Preserve all unrelated production rules, including private finance/registration.
    require(candidate['rules']['.read'] is False and candidate['rules']['.write'] is False,'Root rules must remain closed.')
    require('v2' not in candidate['rules'],'Do not import legacy TEST state rules.')
    for key in ['finance','privateRegistrations','tournamentAccess','playerLibrary','migrations']:
        require(root['v3'][key]==prod['rules']['v3'][key],'Unrelated rule changed: '+key)
    return candidate
def find_event(data):
    matches=[]
    for tid,t in obj(obj(obj(data).get('v3')).get('tournaments')).items():
        m=obj(obj(t).get('meta'))
        if norm(m.get('name'))==norm(EVENT_NAME):
            require(m.get('date')==EVENT_DATE,'A same-named tournament has a different date; review required.')
            require(obj(m.get('mbaLeague')).get('version')==1,'Same-named record is not the league format.')
            matches.append((tid,t))
    require(len(matches)<=1,'Multiple same-named league records; no automatic selection.')
    return matches[0] if matches else (None,None)
def verify_event(tid,t,allow_extra):
    m=obj(t.get('meta')); league=obj(m.get('mbaLeague')); players=obj(league.get('players'))
    require(m.get('id')==tid and m.get('date')==EVENT_DATE and m.get('courts')==2,'League metadata mismatch.')
    require(len(players)==32 and all(obj(x).get('name') and obj(x).get('id')==k for k,x in players.items()),'Expected exactly 32 registered players.')
    require(sorted(vals(league.get('combos')))==['AB','CD','EF','GH'],'Expected A/B, C/D, E/F, G/H.')
    for pool in 'ABCDEFGH':
        require(sum(obj(x).get('pool')==pool for x in players.values())==4,'Expected four players in pool '+pool)
    all_cats=obj(t.get('categories')); teams=obj(t.get('teams'))
    expected={'AB','CD','EF','GH'}
    cats={k:v for k,v in all_cats.items() if obj(v).get('mbaLeagueKey') in expected}
    regular={k:v for k,v in obj(t.get('fixtures')).items() if not obj(v).get('mbaLeagueExtra')}
    print('Category inventory: '+json.dumps([{'name':obj(c).get('name',''), 'leagueKey':obj(c).get('mbaLeagueKey',''), 'entries':len(vals(obj(c).get('entrants'))), 'regularMatches':sum(obj(f).get('categoryId')==cid for f in regular.values())} for cid,c in all_cats.items()],ensure_ascii=False),flush=True)
    require(len(cats)==4,'Expected one category for each of AB/CD/EF/GH; found '+str(len(cats)))
    require(all(obj(f).get('categoryId') in cats for f in regular.values()),'A regular fixture belongs to an unexpected category.')
    for cid,c in all_cats.items():
        if cid in cats:continue
        require(not obj(c).get('mbaLeagueKey'),'Unexpected additional league pool key; review required.')
        # Preserve auxiliary category/group definitions (including team-group metadata).
        # Do not silently delete them or count them as one of the four playing categories.
        require(all(obj(e).get('teamId') in teams for e in vals(obj(c).get('entrants'))),'Auxiliary category contains an unresolved team reference.')
    require(len(regular)==24,'Expected 24 regular matches; found '+str(len(regular)))
    slots=set()
    require(sorted(obj(c).get('mbaLeagueKey','') for c in cats.values())==['AB','CD','EF','GH'],'Category pool keys do not match.')
    for cid,c in cats.items():
        entries={obj(e).get('id'):e for e in vals(obj(c).get('entrants'))}
        require(len(entries)==4 and None not in entries,'Each category must contain four pairs.')
        pairings=set()
        for mid,f in regular.items():
            if f.get('categoryId')!=cid:continue
            require(f.get('id')==mid and f.get('stage')=='league' and f.get('a') in entries and f.get('b') in entries and f.get('a')!=f.get('b'),'Invalid regular fixture.')
            pairing=tuple(sorted((f['a'],f['b'])))
            slot=(f.get('slot'),f.get('court'))
            require(pairing not in pairings and slot not in slots and slot[1] in (1,2) and isinstance(slot[0],int) and slot[0]>0,'Duplicate pairing/court or invalid slot.')
            pairings.add(pairing);slots.add(slot)
        require(len(pairings)==6,'Expected six matches per category.')
        seen=set()
        for e in entries.values():
            team=obj(teams.get(e.get('teamId')))
            ids=[obj(p).get('id') for p in vals(team.get('players'))]
            require(len(ids)==2 and all(pid in players for pid in ids),'Pair has missing players.')
            require(sorted(players[pid].get('pool','') for pid in ids)==sorted(c['mbaLeagueKey']),'Pair belongs to wrong pools.')
            require(len(set(ids))==2 and not seen.intersection(ids),'Duplicate player in a category.')
            seen.update(ids)
        require(len(seen)==8,'Expected eight unique players per category.')
    if not allow_extra:require(len(obj(t.get('fixtures')))==24,'Unexpected extra fixture in copied setup.')
    return regular
def clean_setup(tid,t,production):
    regular=verify_event(tid,t,True)
    result=copy.deepcopy(t)
    # The TEST score/umpire/extra-match history is not real competition data.
    result.pop('results',None)
    result['fixtures']=copy.deepcopy(regular)
    for f in result['fixtures'].values():
        for k in ['umpireUid','umpireName','editorUid','scorerUid','recordedBy','recordedByUid']:
            f.pop(k,None)
    m=result['meta'];league=m['mbaLeague']
    for key in ['overallTie','archived']:
        league.pop(key,None)
    rules=obj(m.get('keralaScoring'))
    if isinstance(rules.get('matchRules'),dict):
        rules['matchRules']={k:v for k,v in rules['matchRules'].items() if k in regular}
    existing=obj(obj(obj(production).get('v3')).get('tournaments'))
    nums=[obj(obj(x).get('meta')).get('serialNo') for x in existing.values()]
    m['serialNo']=1+max([n for n in nums if isinstance(n,int) and not isinstance(n,bool) and n>0]+[0])
    # Fail closed if there are private contact/financial fields in this public record.
    def check(x,path='event'):
        if isinstance(x,dict):
            for k,v in x.items():
                key=norm(k)
                require(key not in {'email','emailid','phone','phonenumber','mobile','mobilenumber','password','token','paymentstatus','paidamount','paymentdetails','bankaccount','upiid'},'Unexpected private field in public setup: '+path+'/'+k)
                check(v,path+'/'+k)
        elif isinstance(x,list):
            for v in x:check(v,path)
    check(result)
    verify_event(tid,result,False)
    return result
def main():
    token=subprocess.check_output(['gcloud','auth','print-access-token'],text=True).strip()
    require(bool(token),'Google Cloud authorization missing.')
    def request(host,path,method='GET',data=None,etag=None,read_etag=False):
        require(host in (PROD,TEST),'Unknown project.')
        require(method=='GET' or host==PROD,'TEST must never be written.')
        headers={'Authorization':'Bearer '+token,'Content-Type':'application/json'}
        if etag is not None:headers['If-Match']=etag
        if read_etag:headers['X-Firebase-ETag']='true'
        body=None if data is None else json.dumps(data,ensure_ascii=False).encode('utf-8')
        req=urllib.request.Request(host+path,method=method,headers=headers,data=body)
        with urllib.request.urlopen(req,timeout=180) as res:
            raw=res.read()
            return (json.loads(raw) if raw else None,res.headers.get('ETag')) if read_etag else (json.loads(raw) if raw else None)
    stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    folder=pathlib.Path.home()/'mba-production-release-backups'/('apply-'+stamp)
    folder.mkdir(parents=True,mode=0o700,exist_ok=False)
    print('Reading and backing up PRODUCTION (no changes yet)...',flush=True)
    prod_rules=request(PROD,'/.settings/rules.json')
    prod=request(PROD,'/.json')
    save(folder/'PRODUCTION_rules_before.json',prod_rules)
    save(folder/'PRODUCTION_database_before.json',prod)
    test_rules=request(TEST,'/.settings/rules.json')
    test=request(TEST,'/.json')
    require(isinstance(prod,dict) and isinstance(test,dict),'Database format mismatch.')
    candidate=build_rules(prod_rules,test_rules)
    save(folder/'PRODUCTION_rules_candidate.json',candidate)
    pv3=obj(prod.get('v3'))
    # Keep existing owner and managed accounts; never copy TEST access scopes or auth users.
    legacy=[uid for uid,x in obj(prod.get('admins')).items() if obj(x).get('active') is True and obj(x).get('role')=='super']
    require(len(legacy)==1,'Expected one existing protected production Super Admin; manual review required.')
    owner=legacy[0]
    current_control=pv3.get('appControl')
    require(current_control is None or (obj(current_control).get('ownerUid')==owner and obj(current_control).get('mode')=='normal'),'Existing app control differs; preserve it and review.')
    prod_id,existing=find_event(prod);test_id,source=find_event(test)
    require(existing is not None or source is not None,'5th MBA League dated 13 Dec 2026 was not found in either database.')
    event_id=prod_id or test_id
    if existing is not None:
        verify_event(event_id,existing,True)
        print('Existing production league found; preserving all its data and scores.')
        event=None
    else:
        require(event_id not in obj(pv3.get('tournaments')),'Tournament ID collides in production.')
        event=clean_setup(event_id,source,prod)
        print('Real league setup found in TEST: 32 players, four playing categories, 24 matches. Auxiliary category definitions are preserved.')
        print('Only setup is copied. TEST scores, tie-breaks, umpire assignments and finance history are NOT copied.')
    current_public=obj(pv3.get('publicTournaments')).get(event_id)
    desired_public={'name':EVENT_NAME,'date':EVENT_DATE,'visible':True}
    require(current_public is None or (obj(current_public).get('visible') is True and norm(obj(current_public).get('name'))==norm(EVENT_NAME) and obj(current_public).get('date')==EVENT_DATE),'Existing event visibility record differs; manual review required.')
    if current_control is None:
        control={'ownerUid':owner,'mode':'normal','requestsEnabled':True,'viewerNotices':True,
                 'updatedBy':owner,'updatedAt':int(datetime.datetime.now(datetime.timezone.utc).timestamp()*1000),
                 'viewerConfigured':True,'viewerFeatures':{'live':True,'fixtures':True,'results':True,'overall':True,'categories':True,'teams':True,'notices':True,'help':True,'requests':True}}
    else:control=None
    plans=[]
    if event is not None:plans.append(('/v3/tournaments/'+event_id+'.json',event))
    if control is not None:plans.append(('/v3/appControl.json',control))
    if current_public is None:plans.append(('/v3/publicTournaments/'+event_id+'.json',desired_public))
    # Compare exact missing-node ETags before creating anything; never overwrite a data node.
    guarded=[]
    for path,value in plans:
        before,etag=request(PROD,path,read_etag=True)
        require(before is None and bool(etag),'Target exists or has no ETag: '+path)
        guarded.append((path,value,etag))
    print('Backup:',folder)
    print('Rules: reviewed scoring/activity/app controls plus revoked account read restrictions. No legacy TEST v2 rules.')
    print('Production existing tournaments/accounts/financial data preserved. Only selected league is made public; prior visibility preserved.')
    print('Firebase emulator and real production-account tests have not been run.')
    if input('Apply this specific PRODUCTION release? Type YES: ').strip()!='YES':
        print('CANCELLED: no changes made.');return
    require(digest(request(PROD,'/.settings/rules.json'))==digest(prod_rules),'Rules changed after backup.')
    require(digest(request(TEST,'/.settings/rules.json'))==TEST_HASH,'TEST rules changed after review.')
    # Refuse if the actual league or protected account changed during the release plan.
    if source is not None and event is not None:
        require(request(TEST,'/v3/tournaments/'+event_id+'.json')==source,'TEST league changed; run a new review.')
    if existing is not None:
        require(request(PROD,'/v3/tournaments/'+event_id+'.json')==existing,'Production league changed; run a new review.')
    require(request(PROD,'/admins/'+owner+'.json')==obj(prod.get('admins')).get(owner),'Protected owner record changed.')
    for path,value,etag in guarded:
        old,now_etag=request(PROD,path,read_etag=True)
        require(old is None and now_etag==etag,'Target changed after plan: '+path)
    WRITES.append('Production rules PUT attempted')
    request(PROD,'/.settings/rules.json','PUT',candidate)
    require(digest(request(PROD,'/.settings/rules.json'))==digest(candidate),'Rules read-back mismatch.')
    print('PASS: Production rules published and read back.',flush=True)
    for path,value,etag in guarded:
        WRITES.append(path+' conditional PUT attempted')
        request(PROD,path,'PUT',value,etag=etag)
        require(normalized_db(request(PROD,path))==normalized_db(value),'Data read-back mismatch: '+path)
        print('PASS: verified '+path,flush=True)
    final=request(PROD,'/v3/tournaments/'+event_id+'.json')
    verify_event(event_id,final,True)
    pub=request(PROD,'/v3/publicTournaments/'+event_id+'.json')
    require(obj(pub).get('visible') is True,'League public catalog missing.')
    print('SUCCESS: MBA PRODUCTION Firebase release verified.')
    print('Event:',EVENT_NAME,EVENT_DATE,'| 32 players | 4 playing categories | 24 regular matches')
    print('New code activation and production account/PWA smoke test remain.')
    print('No TEST or Sigma writes. Private backup retained:',folder)
def self_test():
    import itertools
    tid='test-league'
    players={};cats={};teams={};fixtures={};slot=0
    for key in ('AB','CD','EF','GH'):
        cid='cat'+key;entries=[]
        for i in range(4):
            ids=[p+str(i) for p in key]
            for pid in ids:players[pid]={'id':pid,'name':'Example '+pid,'pool':pid[0]}
            teamid='pair'+key+str(i)
            teams[teamid]={'id':teamid,'players':[players[pid] for pid in ids]}
            entries.append({'id':'entry'+key+str(i),'teamId':teamid})
        cats[cid]={'name':key,'mbaLeagueKey':key,'entrants':entries}
        for a,b in itertools.combinations(entries,2):
            mid='m'+str(slot)
            fixtures[mid]={'id':mid,'categoryId':cid,'a':a['id'],'b':b['id'],'stage':'league','slot':slot//2+1,'court':slot%2+1}
            slot+=1
    cats['aux']={'name':'Team groups','groups':[{'id':'group1','name':'Team A'}]}
    t={'meta':{'id':tid,'name':EVENT_NAME,'date':EVENT_DATE,'courts':2,'mbaLeague':{'version':1,'combos':{k:k for k in ('AB','CD','EF','GH')},'players':players}},'categories':cats,'teams':teams,'fixtures':fixtures}
    require(len(verify_event(tid,t,True))==24,'Valid auxiliary category rejected')
    migrated=clean_setup(tid,t,{})
    require(migrated['categories']['aux']==cats['aux'],'Auxiliary category lost')
    for case in ('extra_match','duplicate_key','wrong_pool'):
        bad=copy.deepcopy(t)
        if case=='extra_match':bad['fixtures']['m0']['categoryId']='aux'
        elif case=='duplicate_key':bad['categories']['aux']['mbaLeagueKey']='AB'
        else:bad['meta']['mbaLeague']['players']['A0']['pool']='B'
        try:verify_event(tid,bad,True)
        except RuntimeError:continue
        raise AssertionError('Failed rejection: '+case)
    print('PASS: four playing categories + auxiliary groups, preservation, three rejection cases.')
if __name__=='__main__':
    try:
        if sys.argv[1:]==['--self-test']:self_test()
        elif not sys.argv[1:]:main()
        else:raise RuntimeError('Unknown arguments')
    except Exception as exc:
        print('STOP:',str(exc))
        print('Operations attempted:',WRITES if WRITES else 'NONE — no writes attempted.')
        if WRITES:print('Do not rerun or share the app until partial release is reviewed; private backup retained.')
        sys.exit(1)
