"""Attach verified YouTube videos to the ANA 205 sections (only the videos column). Titles/ids come from resolved*.json (checked against YouTube search results)."""
import json,sys,re
R=json.load(open("resolved.json"))+json.load(open("resolved2.json"))
def clean(t):
    t=re.sub(r"[^\x20-\x7e\u2013\u2019]","",t); t=re.sub(r"^\d+(\.\d+)?\)?\.?\s+","",t); t=t.replace("EMBROLOGY","Embryology").replace("MEDICALS","").strip(" |-")
    return re.sub(r"\s+"," ",t).strip()
def v(sub,ch):
    for r in R:
        if r["id"] and sub.lower() in r["title"].lower() and ch.lower() in r["channel"].lower(): return {"id":r["id"],"title":clean(r["title"]),"channel":r["channel"]}
    raise SystemExit("missing "+sub+"|"+ch)
K={
(10,1):[("Gametogenesis","Histology Wizard"),("INTRODUCTION TO EMBROLOGY","Learnliftapp")],
(10,2):[("Spermatogenesis & Oogenesis","Conceptual Minds")],
(10,3):[("Male Reproductive System | Spermatogenesis","Ninja")],
(20,1):[("Oogenesis | Gametogenesis","Najeeb")],
(20,2):[("Spermatogenesis & Oogenesis","Conceptual Minds"),("Gametogenesis","Histology Wizard")],
(20,3):[("Down syndrome","Osmosis"),("Turner syndrome","Osmosis"),("Mitosis, Meiosis","Khan")],
(30,1):[("Female Reproductive Cycle","Ninja"),("Menstrual Cycle, Hormones","Armando")],
(30,2):[("Female Reproductive Cycle","Ninja"),("Menstrual Cycle, Hormones","Armando")],
(30,3):[("Menstrual Cycle, Hormones","Armando")],
(40,1):[("Menstrual Cycle, Hormones","Armando"),("Female Reproductive Cycle","Ninja")],
(40,2):[("Female Reproductive Cycle","Ninja"),("Menstrual Cycle, Hormones","Armando")],
(40,3):[("Menstrual Cycle, Hormones","Armando")],
(50,1):[("Fertilization, Zygote, Blastocyst","Armando"),("Fertilization and First Week","Bondok")],
(50,2):[("Fertilization, Cleavage, Blastulation | First week","arpan")],
(50,3):[("Fertilization and First Week","Bondok")],
(60,1):[("Fertilization, Cleavage, Blastulation | First week","arpan")],
(60,2):[("Fertilization, Zygote, Blastocyst","Armando"),("from Fertilization to Gastrulation","Alila")],
(60,3):[("Fertilization and First Week","Bondok")],
(70,1):[("Implantation of the blastocyst","arpan"),("Second Week of Development","PAL")],
(70,2):[("Bilaminar Embryonic Disc","arpan"),("second week of development","Johari")],
(70,3):[("Second Week of Development","PAL"),("second week of development","Johari")],
(80,1):[("Second Week of Development","PAL")],
(90,1):[("primitive streak formed","MediMagic"),("Gastrulation | Primitive streak","SUMIT"),("THIRD WEEK OF HUMAN DEVELOPMENT","ROSE")],
(90,2):[("Gastrulation | Formation of Germ Layers","JJ"),("Ectoderm, Endoderm, & Mesoderm","Dirty"),("Germ layer derivatives","khan"),("Embryology | Ectoderm","Ninja")],
(90,3):[("Week 3 of embryonic development","arpan")],
(100,1):[("Neurulation - Neural Tube & Neural Crest","Medicosis")],
(100,2):[("Neurulation, Vesiculation","Ninja")],
(100,3):[("Embryology of the Nervous System","Dirty")],
(110,1):[("Embryology | Mesoderm","Ninja")],
(110,2):[("Development of the Vertebral Column","Byte")],
(110,3):[("Development of Muscular System","Ninja")],
(120,1):[("Week 4: Embryonic Folding","Maureen"),("Folding of embryo","SUMIT")],
(120,2):[("3D Embryonic Folding Explained","MedicoVisual")],
(130,1):[("Development of the Placenta and Fetal Circulation","Alila")],
(140,1):[("THE PLACENTA-HUMAN EMBRYOLOGY","ROSE")],
(140,2):[("Development Of the Placenta","Najeeb")],
(140,3):[("Development of the Placenta and Fetal Circulation","Alila")],
(150,1):[("Development of the umbilical cord","Osmosis")],
(150,2):[("Development of Fetal Circulation","Ninja")],
(150,3):[("Development of twins","Osmosis"),("Monozygotic and Dizygotic","Henrik"),("Monochorionic vs Dichorionic","FetalTreatment"),("TWINNING","ROSE")],
(160,1):[("Development of Muscular System","Ninja")],
(170,1):[("Causes of Malformations","Human Anatomy")],
(170,2):[("Teratogens","Dirty")],
(180,1):[("Down syndrome","Osmosis"),("Turner syndrome","Osmosis")],
(180,2):[("Birth Defects & Prenatal Diagnosis","Last Minute")],
(180,3):[("Birth Defects & Prenatal Diagnosis","Last Minute")],
}
out=["do $$ begin"]
for (lp,sp),keys in sorted(K.items()):
    vids=[v(a,b) for a,b in keys]
    j=json.dumps(vids).replace("'","''")
    out.append(f"""update public.lesson_sections s set videos = (select coalesce(jsonb_agg(x order by o),'[]'::jsonb) from (select distinct on (x->>'id') x, o from (select x, row_number() over () o from jsonb_array_elements(s.videos || '{j}'::jsonb) x) q order by x->>'id', o) z) from public.lessons l, public.modules m where s.lesson_id=l.id and l.module_id=m.id and m.code='ANA 205' and l.position={lp} and s.position={sp};""")
out.append("end $$;")
open("videos.sql","w").write("\n".join(out)); print(len(K),"sections")
