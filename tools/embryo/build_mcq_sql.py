import json,re
raw=json.load(open("mcq_raw.json"))
def R(a,b): return set(range(a,b+1))
keep_sperm = {0,1,2,4,8,10,11,13,14,16,18,20,22,25,26,28,30,31,32,33,34,35,36,37,38,39,44,45,46,47,49,50,51,53,54,56,57,58,59,61,62,63,64,65,66,67,69,70,71,72,73,74,76,78,79,81,82,83,87,90}
keep_oog = {96,99,100,101,102,103,104,107,108,109,110,111,112,113,114,117,125,126,127,128,129,131,137,139,140,141,142,145,147,148,149,150,156,157,158,159,160,161,162,163,164,166,168,169,171,172,173,174,175,176}
keep_w1 = {178,179,180,181,182,186,187,194,196,199,201,208,210,213,214,215,216,217,218,219,220,222,223,225,226,227,229,231,232,233,234,236,237,238,239,240,241,242}
keep_w2 = {247,250,262,263,265,267,268,269,270,272,273}
keep_w3 = {274,275,276,277,278,281,282,283,284,285,286,287,289,290,291,292,293,294,295}
keep_w48= {296,297,298,299,300,301,303,304,305,306,307,308,309,312,314,315}
keep_n  = {396,397,399,400,401,403,405,406,410,412}
keep = keep_sperm|keep_oog|keep_w1|keep_w2|keep_w3|keep_w48|keep_n
def lesson(i):
    if i<=93: return 10
    if i<=140: return 20
    if i<=163 and i not in (164,): 
        return 30 if i>=141 else 20
    if i in (164,166): return 50
    if i in (168,169,175,176): return 20
    if i in (171,172,173,174): return 30
    if 178<=i<=222 or i in (239,240,241): return 60
    if i in (229,231,232,233,234,236): return 80
    if 223<=i<=242: return 70
    if i in (269,270): return 80
    if 246<=i<=273: return 70
    if i in (276,278,287): return 100
    if 274<=i<=295: return 90
    if i in (296,297,298,299,300): return 110
    if i in (303,304,312,314): return 90
    if i==301: return 90
    if i==305: return 170
    if i==306: return 130
    if i==307: return 180
    if i==308: return 70
    if i==309: return 100
    if i==315: return 140
    if i>=396: return 100
    return None
def clean(t):
    t=re.sub(r"\s*\(Correct Answer\)","",t)
    t=re.sub(r"\s*✦.*$","",t)
    t=t.replace("Dictoyene","Dictyotene")
    return t.strip()
out=[]
gf=[k for k,x in enumerate(raw) if x["ok"] and x["sec"]<3]
assert len(gf)==243
for i in sorted(keep):
    r=raw[gf[i]] if i<243 else raw[i]
    if not r["ok"]: print("notok",i); continue
    L=lesson(i)
    if L is None: print("nolesson",i); continue
    opts=[clean(r["opts"][c]) for c in "ABCD"]
    out.append(dict(l=L,s=clean(r["stem"]).rstrip(),o=opts,k="ABCD".index(r["key"])))
print(len(out))
from collections import Counter; print(sorted(Counter(x["l"] for x in out).items()))
json.dump(out,open("mcq_final.json","w"),ensure_ascii=False)
js=json.dumps(out,ensure_ascii=False).replace("$","\\$") if False else json.dumps(out,ensure_ascii=False)
assert "$q$" not in js
sql=f"""do $mig$
declare r jsonb; lid uuid; qid uuid; oid uuid; cid uuid; i int; n int:=0; pos int;
begin
for r in select * from jsonb_array_elements($q${js}$q$::jsonb) loop
  select l.id into lid from lessons l join modules m on m.id=l.module_id where m.code='ANA 205' and l.position=(r->>'l')::int;
  if lid is null then continue; end if;
  if exists(select 1 from questions q where q.lesson_id=lid and lower(q.stem)=lower(r->>'s')) then continue; end if;
  select coalesce(max(position),0)+1 into pos from questions where lesson_id=lid;
  insert into questions(lesson_id,stem,difficulty,topic,source_ref,position,status,kind,qtype)
   values(lid,r->>'s',2,'Class past questions','Class past-question set (Embryology MCQs, answer key supplied in the file, wording cleaned). Not lecturer-verified.',pos,'draft','standard','mcq') returning id into qid;
  for i in 0..3 loop
    insert into question_options(question_id,text,position) values(qid,r->'o'->>i,i+1) returning id into oid;
    if i=(r->>'k')::int then cid:=oid; end if;
  end loop;
  insert into question_answers(question_id,correct_option_id,explanation,option_notes)
   values(qid,cid,'Correct answer: '||(r->'o'->>((r->>'k')::int))||'.', '{{}}'::jsonb);
  update questions set status='published' where id=qid;
  n:=n+1;
end loop;
raise notice 'inserted %',n;
end $mig$;
"""
open("mcq_import.sql","w").write(sql)
print(len(sql))
