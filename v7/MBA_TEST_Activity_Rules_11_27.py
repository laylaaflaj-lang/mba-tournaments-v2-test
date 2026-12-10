#!/usr/bin/env python3
"""MBA TEST only. Backup, guarded additive activity rules, explicit publish, read-back."""
import argparse, copy, datetime, hashlib, json, os, pathlib, subprocess, sys, urllib.request, urllib.error

URL = 'https://mba-tournaments-v2-test-default-rtdb.asia-southeast1.firebasedatabase.app/.settings/rules.json'
SUPER = "auth != null && ((root.child('admins').child(auth.uid).child('active').val() === true && root.child('admins').child(auth.uid).child('role').val() === 'super') || (root.child('v3').child('access').child(auth.uid).child('active').val() === true && root.child('v3').child('access').child(auth.uid).child('role').val() === 'super'))"
FRAGMENT = json.loads(r'''{
  ".read": "auth != null && ((root.child('admins').child(auth.uid).child('active').val() === true && root.child('admins').child(auth.uid).child('role').val() === 'super') || (root.child('v3').child('access').child(auth.uid).child('active').val() === true && root.child('v3').child('access').child(auth.uid).child('role').val() === 'super'))",
  "$uid": {
    ".read": "auth != null && auth.uid === $uid && auth.token.firebase.sign_in_provider !== 'anonymous'",
    "lastLogin": {
      ".write": "auth != null && auth.uid === $uid && auth.token.firebase.sign_in_provider !== 'anonymous' && newData.exists()",
      ".validate": "newData.isNumber() && newData.val() > 0 && newData.val() <= now + 15000 && (!data.exists() || newData.val() >= data.val())"
    },
    "lastSeen": {
      ".write": "auth != null && auth.uid === $uid && auth.token.firebase.sign_in_provider !== 'anonymous' && newData.exists()",
      ".validate": "newData.isNumber() && newData.val() >= now - 15000 && newData.val() <= now + 15000"
    },
    "sessions": {
      "$session": {
        ".write": "auth != null && auth.uid === $uid && auth.token.firebase.sign_in_provider !== 'anonymous'",
        ".validate": "$session.matches(/^[A-Za-z0-9_-]{8,100}$/) && newData.isNumber() && newData.val() >= now - 15000 && newData.val() <= now + 15000"
      }
    },
    "$other": {
      ".validate": false
    },
    "profile": {
      ".write": "auth != null && auth.uid === $uid && auth.token.firebase.sign_in_provider !== 'anonymous' && newData.exists()",
      ".validate": "newData.hasChildren(['name','email'])",
      "name": {
        ".validate": "newData.isString() && newData.val().length <= 80"
      },
      "email": {
        ".validate": "newData.isString() && newData.val().length <= 160 && ((auth.token.email != null && newData.val() === auth.token.email) || (auth.token.email == null && newData.val() === ''))"
      },
      "$other": {
        ".validate": false
      }
    }
  }
}''')

def digest(obj):
    return hashlib.sha256(json.dumps(obj, sort_keys=True, separators=(',', ':'), ensure_ascii=False).encode()).hexdigest()

def require(ok, message):
    if not ok:
        raise ValueError(message)

def deny(value):
    return value is None or value is False or value == 'false'

def normalize(expr):
    return ''.join(str(expr).split())

def walk_writes(node):
    if not isinstance(node, dict):
        return
    for key, value in node.items():
        if key == '.write':
            yield value
        elif not key.startswith('.'):
            yield from walk_writes(value)

def merge(current):
    require(isinstance(current, dict) and set(current) == {'rules'}, 'Unexpected rules document; manual review required.')
    root = current['rules']
    require(isinstance(root, dict) and isinstance(root.get('v3'), dict), 'Missing v3; manual review required.')
    v3 = root['v3']
    for label, node in [('root', root), ('v3', v3)]:
        require(deny(node.get('.read')) and deny(node.get('.write')), label+' has an inherited grant; cannot safely add private activity.')
        require('.validate' not in node and not any(k.startswith('$') for k in node), label+' has a validation/wildcard rule; manual review required.')
    access = v3.get('access')
    admins = root.get('admins')
    require(isinstance(access, dict) and isinstance(admins, dict), 'Missing protected account rules.')
    require(normalize(access.get('.read')) == normalize(SUPER) and normalize(access.get('.write')) == normalize(SUPER), 'Super Admin predicate differs from reviewed MBA TEST rules.')
    require(all(deny(w) or normalize(w) == normalize(SUPER) for w in walk_writes(access)), 'Unexpected access write grant; manual review required.')
    require(all(deny(w) or normalize(w) == normalize(SUPER) for w in walk_writes(admins)), 'Unexpected legacy admin write grant; manual review required.')
    if 'userActivity' in v3:
        require(v3['userActivity'] == FRAGMENT, 'Activity rules already exist but differ; will not overwrite.')
        return current
    result = copy.deepcopy(current)
    result['rules']['v3']['userActivity'] = copy.deepcopy(FRAGMENT)
    check = copy.deepcopy(result)
    del check['rules']['v3']['userActivity']
    require(check == current, 'Unexpected changes outside activity.')
    return result

def self_test():
    base = {'rules': {'.read': False, '.write': False, 'admins': {'$uid': {'.read':'auth.uid === $uid'}}, 'v3': {'access':{'.read':SUPER,'.write':SUPER},'tournaments':{'sample':1}}}}
    result = merge(base)
    assert result['rules']['v3']['userActivity'] == FRAGMENT
    assert 'userActivity' not in base['rules']['v3']
    assert merge(result) == result
    for edit in ('root_grant','v3_grant','wildcard','existing','super_grant','admin_grant'):
        bad=copy.deepcopy(base)
        if edit=='root_grant': bad['rules']['.read']=True
        if edit=='v3_grant': bad['rules']['v3']['.write']='auth != null'
        if edit=='wildcard': bad['rules']['v3']['$any']={}
        if edit=='existing': bad['rules']['v3']['userActivity']={}
        if edit=='super_grant': bad['rules']['v3']['access']['$uid']={'.write':'auth != null'}
        if edit=='admin_grant': bad['rules']['admins']['$uid']['.write']='auth != null'
        try: merge(bad)
        except ValueError: continue
        raise AssertionError('Guard failed: '+edit)
    print('PASS: additive merge, idempotency and six rejection guards.')

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--apply',action='store_true',help='Allow explicit YES confirmation to publish TEST rules.')
    parser.add_argument('--self-test',action='store_true',help='Local tests only; no network.')
    args=parser.parse_args()
    if args.self_test:
        self_test(); return
    os.umask(0o077)
    token=subprocess.check_output(['gcloud','auth','print-access-token'],text=True).strip()
    require(bool(token), 'No Google Cloud access token.')
    def request(method='GET', document=None):
        data=None if document is None else json.dumps(document,ensure_ascii=False).encode('utf-8')
        req=urllib.request.Request(URL, data=data, method=method, headers={'Authorization':'Bearer '+token,'Content-Type':'application/json'})
        with urllib.request.urlopen(req,timeout=60) as res:
            raw=res.read()
        return json.loads(raw) if raw else None
    current=request()
    folder=pathlib.Path.home()/'mba-test-rules-backups'
    folder.mkdir(mode=0o700, exist_ok=True)
    stamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    backup=folder/('MBA_TEST_before_activity_'+stamp+'.json')
    backup.write_text(json.dumps(current,indent=2,ensure_ascii=False),encoding='utf-8')
    print('TARGET: MBA TEST only'); print('BACKUP:',backup)
    candidate=merge(current)
    if candidate==current:
        print('ALREADY INSTALLED: activity rules match. Check 11.27 with real accounts.'); return
    out=folder/('MBA_TEST_activity_candidate_'+stamp+'.json')
    out.write_text(json.dumps(candidate,indent=2,ensure_ascii=False),encoding='utf-8')
    print('CANDIDATE:',out)
    print('Only added rules.v3.userActivity. No other rules or tournament data changed in candidate.')
    print('Firebase emulator not run. Do not run other rules updates concurrently.')
    if not args.apply:
        print('PREVIEW ONLY: no publish. Run with --apply after review.'); return
    if input('Publish to MBA TEST only? Type YES: ').strip()!='YES':
        print('Cancelled; no changes.'); return
    require(digest(request())==digest(current),'Current rules changed since backup; no publish.')
    request('PUT',candidate)
    require(digest(request())==digest(candidate),'Read-back differs after publish. Check Firebase Console and backup.')
    print('SUCCESS: MBA TEST activity rules published and read back.')
    print('Production and Sigma were not targeted. Real-account activity/security tests still required.')

if __name__=='__main__':
    try: main()
    except (ValueError, OSError, urllib.error.URLError, subprocess.CalledProcessError, EOFError) as exc:
        print('STOP:',str(exc))
        print('If a publish was attempted, verify Firebase Console. Otherwise no change was made.')
        sys.exit(1)
