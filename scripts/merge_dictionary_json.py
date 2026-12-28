#!/usr/bin/env python3
"""Resolve a public/dictionary.json merge conflict by entry id and field (not by line).

Run during a conflicted merge, from the repo root:
    python3 scripts/merge_dictionary_json.py origin/<their-branch>            # both-changed fields: keep ours
    python3 scripts/merge_dictionary_json.py origin/<their-branch> --theirs   # both-changed fields: take theirs
Rules: a change only one side made wins; an entry one side deleted (withdrew)
stays deleted; inside `headword` keys merge separately; `updated_at` takes the
later value; `review_notes` from both sides are joined. Prints any real clashes,
then writes public/dictionary.json; check them, then `git add` it.
"""
import json,subprocess,sys
# 3-way merge of public/dictionary.json: ours as the start; theirs-only changes applied; both-changed fields reported (ours kept unless --theirs)
P='public/dictionary.json'; ref=sys.argv[1]; prefer_theirs='--theirs' in sys.argv
def load(r): return json.loads(subprocess.run(['git','show',f'{r}:{P}'],capture_output=True,check=True).stdout)
mb=subprocess.run(['git','merge-base','HEAD',ref],capture_output=True,text=True).stdout.strip()
b,o,t=load(mb),load('HEAD'),load(ref)
B={w['id']:w for w in b['words']};T={w['id']:w for w in t['words']};O={w['id']:w for w in o['words']}
out=[];dropped=0;tk=0;clash=[]
for w in o['words']:
    i=w['id']
    if i in B and i not in T: dropped+=1; continue
    if i in T and i in B:
        for k in set(T[i])|set(w)|set(B[i]):
            tv,bv,ov=T[i].get(k),B[i].get(k),w.get(k)
            if tv==bv or tv==ov: continue
            if ov==bv: w[k]=tv; tk+=1
            elif k=='updated_at': w[k]=max(ov or '',tv or '')
            elif k=='review_notes': w[k]=' | '.join(x for x in (ov,tv) if x)
            elif all(isinstance(x,dict) for x in (tv,bv,ov)):
                for kk in set(tv)|set(bv)|set(ov):
                    a,bb,c=tv.get(kk),bv.get(kk),ov.get(kk)
                    if a==bb or a==c: continue
                    if c==bb: ov[kk]=a
                    else:
                        clash.append((i,k+'.'+kk))
                        if prefer_theirs: ov[kk]=a
            else:
                clash.append((i,k))
                if prefer_theirs: w[k]=tv
    out.append(w)
added=[T[i] for i in T if i not in B and i not in O]; out+=added
o['words']=out; o['metadata']['total_words']=len(out)
open(P,'w').write(json.dumps(o,ensure_ascii=False,indent=2)+'\n')
print(f'kept {len(out)} dropped {dropped} added {len(added)} theirs-only {tk} clashes {len(clash)}')
for i,k in clash[:20]: print('  clash',i,k, (O[i].get('headword') or {}).get('traditional') if isinstance(O[i].get('headword'),dict) else '')
