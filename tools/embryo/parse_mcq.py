import re,json,sys
src=sys.argv[1]
T=open(src).read()
qpart,apart=T.split("✦ ANSWERS")
# answer keys per section
keys={}
cur=None
for ln in apart.splitlines():
    s=ln.strip()
    if not s: continue
    if re.fullmatch(r"[A-Z][A-Z &\-0-9]+",s) and not re.match(r"\d",s):
        cur=s; keys.setdefault(cur,{}); continue
    if cur is None: continue
    for n,l in re.findall(r"(\d+)\.\s*([A-D])\b",s): keys[cur].setdefault(int(n),l)
    # wrapped line starting with letter after number at previous line end
    m=re.match(r"^([A-D])\.?\s",s)
print({k:len(v) for k,v in keys.items()},file=sys.stderr)
lines=qpart.splitlines()
# strip junk verse blocks
txt="\n".join(lines)
txt=re.sub(r"✦ (Acts|Romans|John)[^\n]*\n(?:[^\n]+\n){1,4}","",txt)
secs=[];cur=None;lastn=0
blocks=re.split(r"\n(?=\d{1,3}\.\s+[A-Z])",txt)
out=[]
sec="SPERMATOGENESIS";prev=0
for b in blocks:
    m=re.match(r"(\d{1,3})\.\s+(.*)",b,re.S)
    if not m: continue
    n=int(m.group(1))
    if n<prev and n<=2: sec=None;  # new section; fill by order
    if n<prev and n<=2: out.append(("NEWSEC",))
    prev=n
    body=m.group(2)
    opts=re.findall(r"●\s*([A-D])\)\s*(.+)",body)
    stem=re.split(r"\n\s*●",body)[0]
    stem=" ".join(stem.split())
    out.append((n,stem,{l:t.strip() for l,t in opts}))
res=[];si=-1
names=["SPERMATOGENESIS","OOGENESIS","WEEK 1","WEEK 2","WEEK 3","WEEKS 4-8","NEURULATION & FORMATION OF SOMITES"]
for o in out:
    if o[0]=="NEWSEC": si+=1; continue
    if si<0: si=0
    res.append(dict(sec=si,n=o[0],stem=o[1],opts=o[2]))
json.dump(res,open("mcq_raw.json","w"),indent=0)
from collections import Counter
print(Counter(r["sec"] for r in res),file=sys.stderr)
print(list(keys.keys()),file=sys.stderr)
json.dump({k:v for k,v in keys.items()},open("mcq_keys.json","w"))
