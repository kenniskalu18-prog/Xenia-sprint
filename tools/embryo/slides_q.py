import json,random
Q=[]
def add(l,stem,right,wrong,exp,kind="standard"):
    Q.append(dict(l=l,s=stem,r=right,w=wrong,e=exp,kind=kind))
# 330 teratology
T=330
add(T,"Teratology is the study of:","the causes, mechanisms and patterns of abnormal development",["the normal sequence of fetal growth","the formation of gametes","the structure of the placenta"],"Teratology studies the causes, mechanisms and patterns of abnormal development.")
add(T,"In 1941 the first well-documented environmental cause of congenital anomalies in humans was reported. It was:","rubella virus infection in early pregnancy",["thalidomide","alcohol","ionizing radiation"],"Rubella in the critical period of eye, heart and ear development caused cataracts, cardiac defects and deafness.")
add(T,"A sedative taken in early pregnancy that produced severe limb anomalies in the infants of the 1960s is:","thalidomide",["tetracycline","phenytoin","warfarin"],"Thalidomide caused limb reduction defects (such as phocomelia) and focused attention on drugs as causes of birth defects.")
add(T,"Roughly what proportion of human anatomic anomalies result from drugs, viruses and other environmental factors?","7% to 10%",["1% to 2%","25% to 30%","50% to 60%"],"About 7 to 10 percent are due to environmental agents; the cause of 50 to 60 percent is unknown.")
add(T,"For about what proportion of congenital anomalies is the cause unknown?","50% to 60%",["5% to 10%","15% to 20%","90%"],"Most anomalies have an unknown cause; many are multifactorial.")
add(T,"Multifactorial inheritance means that an anomaly is caused by:","genetic and environmental factors acting together",["a single dominant gene","a single recessive gene","a numerical chromosome change alone"],"Many common anomalies arise from genetic and environmental factors acting together.")
add(T,"Chromosome abnormalities are found in about what proportion of spontaneously aborted embryos?","50% to 60%",["1% to 5%","10% to 15%","95%"],"Most chromosomally abnormal embryos are lost by spontaneous abortion.")
add(T,"A single umbilical artery should alert the clinician to possible associated anomalies of the:","cardiovascular and renal systems",["limbs and skin only","eye and ear only","teeth and hair only"],"A single umbilical artery is a minor anomaly that points to possible cardiovascular and renal anomalies.")
add(T,"Numerical chromosome abnormalities usually result from:","nondisjunction",["translocation","crossing over","gene mutation"],"Nondisjunction is failure of a chromosome pair or of two chromatids to separate during cell division.")
add(T,"The period of greatest susceptibility of the embryo to major structural birth defects is:","weeks 3 to 8, when organs are forming",["weeks 1 and 2 only","weeks 20 to 28","the last month of pregnancy"],"Organogenesis (weeks 3 to 8) is the critical period for most structural malformations.")
add(T,"Tetracycline taken during pregnancy is most associated with:","staining of the teeth and enamel hypoplasia",["phocomelia","cataracts","neural tube defects"],"Tetracycline binds calcium in developing teeth and bone.")
add(T,"Fetal alcohol syndrome features include:","growth retardation, microcephaly and a characteristic facial appearance",["limb phocomelia","cataracts, deafness and heart defects","absent kidneys only"],"Alcohol is a recognised teratogen producing growth, facial and brain abnormalities.")
# 350 syndromes
S=350
add(S,"The karyotype of Turner syndrome is:","45,X",["47,XXY","47,XXX","46,XY"],"Turner syndrome is monosomy X with a female phenotype.")
add(S,"The karyotype of Klinefelter syndrome is:","47,XXY",["45,X","46,XX","47,XYY only"],"Klinefelter males have an extra X chromosome.")
add(S,"Which syndrome has a simian crease, clinodactyly of the fifth digit and a flat nasal bridge?","Down syndrome (trisomy 21)",["Edwards syndrome","Patau syndrome","Turner syndrome"],"These are classic features of trisomy 21.")
add(S,"Rocker-bottom feet, a prominent occiput and a short sternum are features of:","Edwards syndrome (trisomy 18)",["Down syndrome","Patau syndrome","Klinefelter syndrome"],"Trisomy 18 has an incidence of about 1 in 8000.")
add(S,"Bilateral cleft lip and palate, polydactyly and microphthalmia suggest:","Patau syndrome (trisomy 13)",["Edwards syndrome","Down syndrome","Turner syndrome"],"Trisomy 13 has an incidence of about 1 in 12,000.")
add(S,"The incidence of Down syndrome is about:","1 in 800 live births",["1 in 80","1 in 8000","1 in 80,000"],"Trisomy 21 is the most common viable autosomal trisomy.")
add(S,"About 40% of males with Klinefelter syndrome have:","gynecomastia",["webbed neck","rocker-bottom feet","polydactyly"],"Small testes, aspermatogenesis, tall stature and gynecomastia are typical.")
add(S,"In Turner syndrome, secondary sexual characteristics fail to develop in about 90% of girls and treatment requires:","hormone replacement",["testosterone only","chromosome repair","no treatment is ever needed"],"Ovarian failure means estrogen replacement is needed.")
add(S,"Cri du chat syndrome results from deletion of part of the short arm of chromosome:","5",["13","18","21"],"The name refers to the cat-like cry of the infant.")
add(S,"Major structural anomalies are present at birth in about what proportion of newborns?","3%",["0.03%","30%","60%"],"Further anomalies found later bring the incidence to about 6% at 2 years and 8% at 5 years.")
add(S,"Ninety percent of infants with three or more minor anomalies also have:","one or more major defects",["no other problems","only chromosomal mosaicism","hearing loss only"],"Multiple minor anomalies are a marker for major defects.")
# 360 clinical vignettes
C=360
add(C,"A newborn has a flat nasal bridge, upward-slanting palpebral fissures, a single palmar crease and a ventricular septal defect. The most likely karyotype is:","trisomy 21",["trisomy 18","trisomy 13","45,X"],"These are the features of Down syndrome.","clinical")
add(C,"A tall man has small firm testes, gynecomastia and infertility due to aspermatogenesis. The most likely karyotype is:","47,XXY",["45,X","47,XYY","46,XX"],"This is Klinefelter syndrome.","clinical")
add(C,"A girl with short stature and a webbed neck fails to develop breasts at puberty. The most likely karyotype is:","45,X",["47,XXX","47,XXY","46,XY"],"This is Turner syndrome.","clinical")
add(C,"A newborn has rocker-bottom feet, a prominent occiput, micrognathia, low-set ears and a ventricular septal defect. The diagnosis is:","trisomy 18",["trisomy 21","trisomy 13","cri du chat syndrome"],"These are the features of Edwards syndrome.","clinical")
add(C,"A newborn has bilateral cleft lip and palate, polydactyly, microphthalmia and scalp defects. The diagnosis is:","trisomy 13",["trisomy 18","trisomy 21","Klinefelter syndrome"],"These are the features of Patau syndrome.","clinical")
add(C,"An infant has cataracts, a heart defect and deafness. Her mother had a rash illness in the first trimester. The responsible agent is:","rubella virus",["thalidomide","cytomegalovirus only","Toxoplasma only"],"Rubella in the critical period of eye, heart and ear development produces this triad.","clinical")
add(C,"An infant is born with phocomelia. Her mother took a sedative in early pregnancy. The likely drug is:","thalidomide",["tetracycline","warfarin","isoniazid"],"Thalidomide is a classic cause of limb reduction defects.","clinical")
add(C,"A newborn has a single umbilical artery. The clinician should look for associated anomalies of the:","heart and kidneys",["teeth","hair","fingernails only"],"A single umbilical artery is associated with cardiovascular and renal anomalies.","clinical")
# 60 uterine cycle
U=60
add(U,"Which phase of the uterine cycle is controlled mainly by estrogen from growing ovarian follicles?","the proliferative phase",["the secretory phase","the menstrual phase only","the ischemic phase only"],"Rising estrogen rebuilds the functional layer of the endometrium.")
add(U,"The secretory phase of the uterine cycle is controlled mainly by:","progesterone from the corpus luteum",["estrogen from the follicle alone","FSH from the pituitary directly","hCG from the placenta"],"Progesterone makes the glands coil and secrete.")
add(U,"Which layer of the endometrium is shed during menstruation?","the functional layer",["the basal layer","the myometrium","the perimetrium"],"The basal layer is retained and regenerates the functional layer.")
add(U,"Menstruation occurs because falling progesterone and estrogen cause:","spiral arteries to constrict, producing ischemia of the functional layer",["the uterine tubes to close","the myometrium to thicken","the basal layer to be shed"],"Ischemia and necrosis of the functional layer lead to bleeding.")
add(U,"In a 28-day cycle ovulation occurs at about day:","14",["1","7","24"],"The LH surge triggers ovulation about 14 days before the next menses.")
add(U,"Compared with the proliferative phase, the secretory phase has a relatively constant length of about:","14 days",["5 days","7 days","21 days"],"Variation in cycle length is mostly in the proliferative phase.")
add(U,"During the secretory phase the endometrial glands become:","coiled and filled with secretion",["straight and narrow","absent","lined by squamous epithelium"],"Glycogen-rich secretion prepares the endometrium for implantation.")
add(U,"If pregnancy occurs, the corpus luteum is maintained by:","hCG from the syncytiotrophoblast",["FSH","oxytocin","prolactin from the placenta alone"],"hCG keeps the corpus luteum secreting progesterone until the placenta takes over.")
# 280 placenta abnormalities
P=280
add(P,"Painless bright-red vaginal bleeding in the third trimester suggests:","placenta previa",["placental abruption","hydatidiform mole","ectopic pregnancy"],"In placenta previa the placenta covers or lies near the internal os.")
add(P,"Painful bleeding with a rigid tender uterus suggests:","placental abruption",["placenta previa","vasa previa","placenta accreta"],"Premature separation of a normally sited placenta causes painful bleeding.")
add(P,"In placenta accreta the chorionic villi attach to the myometrium because the following layer is deficient:","decidua basalis",["amnion","chorionic plate","umbilical cord"],"Absent decidua basalis lets villi anchor directly into the myometrium.")
add(P,"Placenta percreta is villous invasion that reaches:","through the myometrium to the serosa or beyond",["only the decidua","only the endometrium","the amniotic cavity"],"Accreta, increta and percreta describe increasing depth of invasion.")
add(P,"A major risk factor for placenta previa and accreta is:","previous cesarean section",["nulliparity under 20","low maternal weight","breast feeding"],"Uterine scarring predisposes to abnormal placentation.")
add(P,"The usual complication of a retained, adherent placenta after delivery is:","postpartum hemorrhage",["fetal anemia","polyhydramnios","preeclampsia"],"The placenta fails to separate and the uterus cannot contract.")
add(P,"A normal placenta at term weighs about:","500 g",["50 g","5 kg","1.5 kg"],"It is discoid, about 15 to 25 cm across.")
add(P,"A complete hydatidiform mole typically has:","a 46,XX karyotype of paternal origin and no embryo",["a 69,XXY karyotype with a fetus","a 45,X karyotype","a normal fetus with a large placenta"],"The ovum nucleus is lost and the paternal set duplicates.")
# 300 twinning
W=300
add(W,"Dizygotic twins arise from:","two ova fertilized by two sperm",["one zygote that splits","one ovum fertilized by two sperm","an incomplete splitting of the primitive streak"],"They are genetically as alike as ordinary siblings.")
add(W,"Monozygotic twins arise from:","a single zygote that divides into two embryos",["two ova and two sperm","two sperm and one ovum","two corpora lutea"],"They are genetically identical and always of the same sex.")
add(W,"Splitting of the embryo at the morula stage (before day 3) gives:","dichorionic diamniotic monozygotic twins",["monochorionic monoamniotic twins","conjoined twins","dizygotic twins"],"Each embryo forms its own chorion and amnion.")
add(W,"Splitting of the inner cell mass at the blastocyst stage gives:","monochorionic diamniotic twins",["dichorionic diamniotic twins","monochorionic monoamniotic twins","conjoined twins"],"This is the most common type of monozygotic twinning.")
add(W,"Monochorionic monoamniotic twins result from splitting of:","the embryonic disc in the bilaminar disc stage",["the two-cell zygote","the morula","the trophoblast"],"They share one chorion and one amnion.")
add(W,"Conjoined twins result from:","incomplete separation of the embryonic disc",["fertilization by two sperm","two separate implantations","early splitting of the morula"],"Late and incomplete splitting leaves the twins joined.")
add(W,"Twin-twin transfusion occurs in:","monochorionic placentas through vascular anastomoses",["dichorionic placentas","dizygotic twins","triplets only"],"Shared placental vessels allow blood to pass from one twin to the other.")
add(W,"Which twins may be of different sexes?","dizygotic twins",["monozygotic twins","conjoined twins","all of the above"],"Monozygotic twins share the same genetic sex.")
# 340 TORCH
H=340
add(H,"In the acronym TORCH the letters stand for toxoplasmosis, other infections, rubella, cytomegalovirus and:","herpes simplex",["hepatitis B","HIV","hookworm"],"These infections can cross the placenta or be acquired at birth.")
add(H,"The congenital rubella triad is:","cataracts, heart defects and deafness",["microcephaly, limb defects and anemia","hydrocephalus, rash and anemia","cleft lip, cleft palate and spina bifida"],"The risk is greatest when infection occurs in the first trimester.")
add(H,"Hydrocephalus, chorioretinitis and intracranial calcifications suggest congenital:","toxoplasmosis",["rubella","syphilis","varicella"],"Toxoplasma is acquired from cat faeces or undercooked meat.")
add(H,"The most common congenital viral infection, causing sensorineural deafness and microcephaly, is:","cytomegalovirus",["rubella","herpes simplex","Zika virus"],"CMV can cause periventricular calcification.")
add(H,"Zika virus infection in pregnancy is associated with:","microcephaly",["cataracts","polydactyly","cleft palate"],"Zika is a recognised cause of congenital brain abnormalities.")
add(H,"Hutchinson teeth and a saddle nose are late features of congenital:","syphilis",["rubella","toxoplasmosis","herpes simplex"],"Treponema pallidum crosses the placenta.")
add(H,"Neonatal herpes simplex infection is usually acquired:","during passage through an infected birth canal",["from the ovum","through breast milk only","from the chorionic plate"],"Most infections are acquired at delivery.")
# 190 NTD
N=190
add(N,"Anencephaly results from failure of closure of the:","rostral (cranial) neuropore",["caudal neuropore","notochord","neural crest"],"Anencephaly is associated with elevated alpha-fetoprotein and polyhydramnios.")
add(N,"Spina bifida occulta is usually marked on the skin by:","a tuft of hair over the defect",["a large sac of fluid","an open spinal cord","paralysis of the legs"],"There is failure of fusion of the vertebral arch without protrusion of the cord.")
add(N,"A meningomyelocele sac contains:","meninges and spinal cord or nerve roots",["only cerebrospinal fluid","only meninges","only fat"],"Neurological deficit is common.")
add(N,"Maternal supplementation that reduces the risk of neural tube defects is:","folic acid",["vitamin K","vitamin C","iron"],"Folic acid is taken before conception and in early pregnancy.")
add(N,"A raised maternal serum level of which substance suggests an open neural tube defect?","alpha-fetoprotein",["hCG","estriol","progesterone"],"Alpha-fetoprotein leaks from the open defect into the amniotic fluid.")
# 200 mesoderm
M=200
add(M,"Intermediate mesoderm gives rise mainly to the:","urogenital system",["somites","heart","limb skeleton"],"Kidneys and gonads develop from the intermediate mesoderm.")
add(M,"Paraxial mesoderm forms:","somitomeres and somites",["the notochord","the heart tube","the amnion"],"Somites form from the 20th day onward.")
add(M,"The lateral plate mesoderm splits into somatic and splanchnic layers because of:","the intraembryonic coelom",["the neural tube","the primitive streak","the notochord"],"The somatic layer lines the body wall; the splanchnic layer surrounds the viscera.")
add(M,"The splanchnic layer of lateral plate mesoderm gives rise to the:","wall of the gut and visceral serous membranes",["parietal serous membranes","dermatomes","kidneys"],"The somatic layer forms the parietal membranes.")
# 250 parturition
F=250
add(F,"The first stage of labor ends when the cervix is dilated to:","10 cm",["2 cm","5 cm","7 cm"],"It begins with regular contractions and ends at full dilation.")
add(F,"The second stage of labor is the stage of:","expulsion of the fetus",["cervical dilation","delivery of the placenta","uterine involution"],"It runs from full dilation to birth of the baby.")
add(F,"The third stage of labor is the:","delivery of the placenta and membranes",["expulsion of the fetus","latent phase","cervical effacement"],"The placenta separates and is delivered with the membranes.")
add(F,"The hormone from the posterior pituitary that stimulates uterine contractions in labor is:","oxytocin",["FSH","prolactin","hCG"],"Oxytocin is released with stretch of the cervix and also used to induce labor.")
add(F,"A full-term pregnancy lasts about how many days from fertilization?","266",["200","300","180"],"This is about 280 days from the last menstrual period.")
random.seed(205)
out=[]
for q in Q:
    opts=[q["r"]]+q["w"]; random.shuffle(opts)
    out.append(dict(l=q["l"],s=q["s"],o=opts,k=opts.index(q["r"]),e=q["e"],kind=q["kind"]))
json.dump(out,open("slides_q.json","w"),ensure_ascii=False)
js=json.dumps(out,ensure_ascii=False)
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
   values(lid,r->>'s',2,'Class slides','AI-written from the ANA 205 class slides. Not verified by the lecturer.',pos,'draft',r->>'kind','mcq') returning id into qid;
  for i in 0..3 loop
    insert into question_options(question_id,text,position) values(qid,r->'o'->>i,i+1) returning id into oid;
    if i=(r->>'k')::int then cid:=oid; end if;
  end loop;
  insert into question_answers(question_id,correct_option_id,explanation,option_notes) values(qid,cid,r->>'e','{{}}'::jsonb);
  n:=n+1;
end loop;
raise notice 'inserted %',n;
end $mig$;
"""
open("slides_q.sql","w").write(sql); print(len(out),len(sql))
