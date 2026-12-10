#!/usr/bin/env python3
"""Read-only release preflight: no database writes, rules publishes, or data migration."""
import datetime, hashlib, json, os, pathlib, subprocess, sys, urllib.request
os.umask(0o077)
HOSTS={
 'TEST':'https://mba-tournaments-v2-test-default-rtdb.asia-southeast1.firebasedatabase.app',
 'PRODUCTION':'https://mba-tournaments-production-default-rtdb.asia-southeast1.firebasedatabase.app'
}
def read(host,path,token):
    req=urllib.request.Request(host+path,headers={'Authorization':'Bearer '+token})
    with urllib.request.urlopen(req,timeout=180) as res:
        return json.load(res)
def save(path,obj):
    tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf-8')
    tmp.replace(path)
def asdict(x): return x if isinstance(x,dict) else {}
def changed(a,b,p=''):
    if a==b:return []
    if isinstance(a,dict) and isinstance(b,dict):
        result=[]
        for k in sorted(a.keys()|b.keys()):
            name=p+'/'+k
            if k not in a:result.append({'path':name,'change':'TEST only'})
            elif k not in b:result.append({'path':name,'change':'PRODUCTION only'})
            else:result.extend(changed(a[k],b[k],name))
        return result
    return [{'path':p,'change':'different'}]
def summary(data):
    v3=asdict(asdict(data).get('v3'))
    ts=asdict(v3.get('tournaments'))
    users=asdict(v3.get('access'))
    pubs=asdict(v3.get('publicTournaments'))
    league=[]
    for k,val in ts.items():
        x=asdict(val)
        name=str(x.get('name',''))
        if 'mba' in name.lower() or 'league' in name.lower() or x.get('mbaLeague'):
            league.append({'id':k,'name':name,'date':x.get('date'),'public':k in pubs,'fixtures':len(x.get('fixtures') or []),'results':len(x.get('results') or [])})
    return {'tournament_count':len(ts),'managed_accounts':len(users),'league_tournaments':league,'legacy_admin_count':len(asdict(asdict(data).get('admins'))),'active_super_count':sum(1 for x in users.values() if isinstance(x,dict) and x.get('role')=='super' and x.get('active') is True)}
def main():
    token=subprocess.check_output(['gcloud','auth','print-access-token'],text=True).strip()
    if not token:raise RuntimeError('Google Cloud authorization missing')
    stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    folder=pathlib.Path.home()/'mba-production-release-backups'/stamp
    folder.mkdir(parents=True,mode=0o700,exist_ok=False)
    rules={}; summaries={}
    for env,host in HOSTS.items():
        print('Reading '+env+' rules...',flush=True)
        rules[env]=read(host,'/.settings/rules.json',token)
        if not isinstance(rules[env],dict) or not isinstance(rules[env].get('rules'),dict):
            raise RuntimeError('Unexpected '+env+' rules format')
        save(folder/(env+'_rules.json'),rules[env])
        print('Reading '+env+' database snapshot...',flush=True)
        data=read(host,'/.json',token)
        if env=='PRODUCTION':
            save(folder/'PRODUCTION_database_backup.json',data)
            print('Production database backup saved privately in Cloud Shell.',flush=True)
        summaries[env]=summary(data)
        del data
    diff=changed(rules['PRODUCTION'],rules['TEST'])
    report={'created_utc':stamp,'read_only':True,'summaries':summaries,'rules_diff_paths':diff,'test_rules':rules['TEST'],'production_rules':rules['PRODUCTION']}
    target=pathlib.Path.home()/'MBA_RELEASE_RULES_REVIEW.json'
    save(target,report)
    print(json.dumps(summaries,ensure_ascii=False,indent=2))
    print('Different rules paths:',len(diff))
    print('Private backup directory:',folder)
    print('REVIEW FILE:',target)
    print('SUCCESS: read-only preflight complete. No Firebase data or rules changed.')
    print('Share only MBA_RELEASE_RULES_REVIEW.json in your private ChatGPT conversation; do not share database backups.')
if __name__=='__main__':
    try:main()
    except Exception as exc:
        print('STOP:',str(exc));print('No database writes were attempted.');sys.exit(1)
