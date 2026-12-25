"""Checks tools.txt and needs.txt, then with -w writes them into data/data.js (hero.kit, hero.weak): python3 build.py [-w]"""
import json,sys,itertools,pathlib
T=pathlib.Path(__file__).parent;P=T.parent.parent/'data/data.js'
s=open(P).read();i=s.index('{');j=s.rindex('}')+1;D=json.loads(s[i:j]);by={h['id']:h for h in D['heroes']}
rows=lambda f:[l.rstrip('\n').split('|') for l in open(T/f) if l.strip() and l[0]!='#']
for h in D['heroes']:h['kit']=[];h['weak']=[]
used=set()
for h,a,t,how in rows('tools.txt'):
    n=[x['id'] for x in by[h]['ab']].index(a);by[h]['kit'].append([n,t.split(','),how])
have={t for h in by.values() for k in h['kit'] for t in k[1]}
for r in rows('needs.txt'):
    assert len(r)==6,r
    h,t,a,verb,do,own=r;n=[x['id'] for x in by[h]['ab']].index(a);bad=set(t.split(','))-have;print("no tool has",bad,r[:2]) if bad else 0;by[h]['weak'].append([t.split(','),n,verb,do,own])
bad=[(h['id'],len(h['kit'])) for h in D['heroes'] if len(h['kit'])!=4];print('kit',bad)
def pairs(me,foe):
    out=[]
    for t,n,verb,do,own in foe['weak']:
        for k in me['kit']:
            if set(t)&set(k[1]):out.append((k[0],n,verb,do,k[2]))
    return out
low=[]
for a,b in itertools.permutations(D['heroes'],2):
    c=len({p[0] for p in pairs(a,b)})
    if c<3:low.append((a['id'],b['id'],c))
print(len(low),'thin',low[:12]);print('longest',max(len(p[3])+len(p[4]) for a,b in itertools.permutations(D['heroes'],2) for p in pairs(a,b)))
print('no reverse',sum(not pairs(b,a) for a,b in itertools.permutations(D['heroes'],2)))
if '-w' in sys.argv:open(P,'w').write(s[:i]+json.dumps(D,ensure_ascii=False,separators=(',',':'))+s[j:])
