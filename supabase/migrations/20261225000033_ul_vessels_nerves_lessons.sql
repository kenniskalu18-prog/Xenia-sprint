select set_config('request.jwt.claim.sub',(select user_id::text from public.user_roles where role='super_admin' order by 1 limit 1),true);
-- Dedicated lessons: arteries (252), veins (253), nerves (254) of the upper limb, ANA 201a
insert into public.lessons (module_id,title,objectives,body,source_ref,position,status,thumb,is_sample)
select m.id,$q$Subclavian, axillary and brachial arteries$q$,array[$q$Describe the three parts of the subclavian artery and name its branches$q$,$q$Name the branches of each part of the axillary artery$q$,$q$Trace the brachial artery, its branches and the cubital anastomosis$q$,$q$Follow the radial and ulnar arteries from the cubital fossa to the wrist$q$],$q$## The arterial chain of the upper limb

One artery changes name three times between the thorax and the elbow: **subclavian**, **axillary**, **brachial**. Learn the landmarks where the name changes.

- Subclavian becomes axillary at the **lateral border of the first rib**.
- Axillary becomes brachial at the **lower border of teres major**.
- Brachial divides into radial and ulnar in the **cubital fossa**.
$q$,$q$AI-written for review; class slides and Moore, Clinically Oriented Anatomy$q$,252,'published',$q$wrist-arterial-supply$q$,false from public.modules m where m.code='ANA 201a'
and not exists (select 1 from public.lessons x where x.module_id=m.id and x.position=252);
update public.lessons x set prerequisite_lesson_id=(select p.id from public.lessons p where p.module_id=x.module_id and p.position=250) where x.position=252 and x.module_id=(select id from public.modules where code='ANA 201a');
insert into public.lesson_sections (lesson_id,position,title,body,source,textbook_ref,videos,summary,checks,models,slides,status)
select x.id,1,$q$The subclavian artery and its branches$q$,$q$## The subclavian artery

The **right subclavian** arises from the **brachiocephalic trunk** behind the sternoclavicular joint. The **left subclavian** arises directly from the **arch of the aorta**. Each artery arches over the cervical pleura and the apex of the lung, passes between **scalenus anterior** and **scalenus medius**, and ends at the **lateral border of the first rib**, where it becomes the axillary artery.

### Parts, named by scalenus anterior

- **First part:** medial to scalenus anterior. Branches: **vertebral artery**, **internal thoracic artery**, **thyrocervical trunk**.
- **Second part:** behind scalenus anterior. Branch: **costocervical trunk**.
- **Third part:** lateral to scalenus anterior, from the muscle to the first rib. Usually no branch; the **dorsal scapular artery** sometimes arises here.

### Thyrocervical trunk

Short trunk with three branches: **inferior thyroid**, **suprascapular** and **transverse cervical** arteries. The suprascapular artery runs **above** the superior transverse scapular ligament; the suprascapular nerve runs **below** it.

### Relations to remember

- The **subclavian vein** lies in front of scalenus anterior and the artery behind it.
- The **phrenic nerve** crosses in front of scalenus anterior. The **roots and trunks of the brachial plexus** lie above and behind the third part of the artery.
- Compression of the artery by a **cervical rib** or tight scalene muscles gives **thoracic outlet syndrome**.$q$,'both','',$q$[{"id": "M0jOdAo6_Go", "title": "Axillary and brachial artery", "channel": "Adel Bondok"}]$q$::jsonb,$q$The subclavian arises from the brachiocephalic trunk on the right and the aortic arch on the left. Scalenus anterior divides it into three parts. The vertebral, internal thoracic and thyrocervical trunk come from the first part.$q$,$q$["I can name the three parts of the subclavian artery", "I can list the branches of the first part", "I know the branches of the thyrocervical trunk", "I know where the subclavian becomes the axillary artery"]$q$::jsonb,'[]'::jsonb,$q$[{"id": "own-ul-vessels-v3", "kind": "slides", "note": "Handwritten notes: From the subclavian artery to the fingertips", "title": "Upper limb vessels"}]$q$::jsonb,'published'
from public.lessons x join public.modules m on m.id=x.module_id where m.code='ANA 201a' and x.position=252
and not exists (select 1 from public.lesson_sections e where e.lesson_id=x.id and e.position=1);
insert into public.lesson_sections (lesson_id,position,title,body,source,textbook_ref,videos,summary,checks,models,slides,status)
select x.id,2,$q$The axillary artery$q$,$q$## The axillary artery

The axillary artery runs from the **lateral border of the first rib** to the **lower border of teres major**. **Pectoralis minor** crosses it and divides it into three parts.

### Branches, by the rule 1, 2, 3

- **First part** (one branch): **superior thoracic artery**.
- **Second part** (two branches): **thoracoacromial artery** and **lateral thoracic artery**.
- **Third part** (three branches): **subscapular artery**, **anterior circumflex humeral** and **posterior circumflex humeral** arteries.

### Useful details

- The thoracoacromial artery pierces the **clavipectoral fascia** and has four branches: **acromial, clavicular, deltoid and pectoral**.
- The subscapular artery is the **largest branch**. It gives the **circumflex scapular** and **thoracodorsal** arteries.
- The posterior circumflex humeral artery passes through the **quadrangular space** with the **axillary nerve**.
- The three **cords** of the brachial plexus are named by their position around the second part of the artery.

### Scapular anastomosis

Joins the subclavian system (**suprascapular**, **dorsal scapular**) to the axillary system (**circumflex scapular**, from the subscapular). It provides collateral flow if the axillary artery is blocked beyond the subscapular origin.$q$,'both','',$q$[{"id": "M0jOdAo6_Go", "title": "Axillary and brachial artery", "channel": "Adel Bondok"}]$q$::jsonb,$q$Pectoralis minor divides the axillary artery into three parts that give 1, 2 and 3 branches. The subscapular artery is the largest branch and supplies the scapular anastomosis.$q$,$q$["I can name the branch of the first part", "I can name the two branches of the second part", "I can name the three branches of the third part", "I can explain the scapular anastomosis"]$q$::jsonb,'[]'::jsonb,$q$[{"id": "own-ul-vessels-v3", "kind": "slides", "note": "Handwritten notes: From the subclavian artery to the fingertips", "title": "Upper limb vessels"}]$q$::jsonb,'published'
from public.lessons x join public.modules m on m.id=x.module_id where m.code='ANA 201a' and x.position=252
and not exists (select 1 from public.lesson_sections e where e.lesson_id=x.id and e.position=2);
insert into public.lesson_sections (lesson_id,position,title,body,source,textbook_ref,videos,summary,checks,models,slides,status)
select x.id,3,$q$The brachial artery and the cubital anastomosis$q$,$q$## The brachial artery

The brachial artery begins at the **lower border of teres major** and ends in the **cubital fossa**, at the level of the **neck of the radius**, by dividing into the **radial** and **ulnar** arteries.

### Course

- In the upper arm it lies on the medial side, next to the **median nerve** (which crosses in front of the artery from lateral to medial near the middle of the arm).
- In the cubital fossa it lies **medial to the biceps tendon** and **deep to the bicipital aponeurosis**, with the median nerve medial to it.
- The **pulse** is felt medial to the biceps tendon. This is where **blood pressure** is measured with the stethoscope.

### Branches

- **Profunda brachii artery:** the largest. Runs with the **radial nerve** in the **radial groove** and gives the **middle** and **radial collateral** arteries.
- **Superior ulnar collateral** and **inferior ulnar collateral** arteries.
- **Nutrient artery** to the humerus, and **muscular branches**.

### Cubital (elbow) anastomosis

Collateral channels around the elbow link the brachial branches (profunda brachii, superior and inferior ulnar collateral) to the **recurrent branches** of the radial, ulnar and interosseous arteries. If the brachial artery is blocked below the profunda, blood still reaches the forearm.

### Clinical

- A **supracondylar fracture** of the humerus can kink or tear the brachial artery. Ischaemia of the forearm flexors leads to **Volkmann ischaemic contracture**.
- Compress the artery against the humerus in the **medial arm** to control bleeding in the limb.$q$,'both','',$q$[{"id": "M0jOdAo6_Go", "title": "Axillary and brachial artery", "channel": "Adel Bondok"}, {"id": "45O-RcGtVUg", "title": "Ulnar and radial arteries", "channel": "Adel Bondok"}]$q$::jsonb,$q$The brachial artery runs from teres major to the cubital fossa, where it divides at the radial neck. Profunda brachii accompanies the radial nerve. The cubital anastomosis keeps the forearm supplied if the artery is blocked.$q$,$q$["I know where the brachial artery begins and divides", "I can describe its relation to the biceps tendon in the cubital fossa", "I can name its branches", "I can describe the cubital anastomosis"]$q$::jsonb,'[]'::jsonb,$q$[{"id": "own-ul-vessels-v3", "kind": "slides", "note": "Handwritten notes: From the subclavian artery to the fingertips", "title": "Upper limb vessels"}]$q$::jsonb,'published'
from public.lessons x join public.modules m on m.id=x.module_id where m.code='ANA 201a' and x.position=252
and not exists (select 1 from public.lesson_sections e where e.lesson_id=x.id and e.position=3);
insert into public.lesson_sections (lesson_id,position,title,body,source,textbook_ref,videos,summary,checks,models,slides,status)
select x.id,4,$q$Radial and ulnar arteries in the forearm$q$,$q$## Radial and ulnar arteries

### Ulnar artery

- The larger terminal branch. It passes deep to the pronator teres and the superficial flexors and runs beside the **ulnar nerve** in the lower forearm.
- Branches: **anterior and posterior ulnar recurrent** arteries, the **common interosseous artery** (which divides into **anterior** and **posterior interosseous** arteries), then **palmar and dorsal carpal** branches.
- Enters the hand **superficial to the flexor retinaculum**, lateral to the pisiform, through the **Guyon canal**, and forms the **superficial palmar arch**.

### Radial artery

- Runs under **brachioradialis** and lies on the lateral side of the lower forearm, where the **pulse** is taken at the wrist, between the tendons of flexor carpi radialis and the radius.
- Branches: **radial recurrent**, **palmar carpal**, **superficial palmar** branch.
- Turns round the wrist, crosses the **anatomical snuffbox**, passes between the two heads of the first dorsal interosseous and forms the **deep palmar arch**.

### Allen test

Occlude both arteries, clench and release the fist, then release one artery at a time. The hand should flush within seconds. It checks that each artery alone can supply the hand before radial artery puncture.$q$,'both','',$q$[{"id": "45O-RcGtVUg", "title": "Ulnar and radial arteries", "channel": "Adel Bondok"}]$q$::jsonb,$q$The ulnar artery is larger, gives the common interosseous, and forms the superficial arch. The radial artery lies at the wrist for the pulse, crosses the snuffbox and forms the deep arch.$q$,$q$["I can name the branches of the ulnar artery", "I know where the radial pulse is taken", "I can describe the path of each artery into the hand", "I can describe the Allen test"]$q$::jsonb,'[]'::jsonb,$q$[{"id": "own-ul-vessels-v3", "kind": "slides", "note": "Handwritten notes: From the subclavian artery to the fingertips", "title": "Upper limb vessels"}]$q$::jsonb,'published'
from public.lessons x join public.modules m on m.id=x.module_id where m.code='ANA 201a' and x.position=252
and not exists (select 1 from public.lesson_sections e where e.lesson_id=x.id and e.position=4);
insert into public.lessons (module_id,title,objectives,body,source_ref,position,status,thumb,is_sample)
select m.id,$q$Veins of the upper limb: cephalic, basilic and axillary$q$,array[$q$Describe the dorsal venous network and the cephalic and basilic veins$q$,$q$Explain where the cephalic and basilic veins end$q$,$q$Identify the median cubital vein and use it for venepuncture$q$,$q$Trace the axillary and subclavian veins and describe the clinical issues$q$],$q$## Veins of the upper limb

Superficial veins lie in the subcutaneous tissue and drain the skin. Deep veins (**venae comitantes**) accompany the arteries. The two systems join through perforating veins and end in the **axillary vein**.
$q$,$q$AI-written for review; class slides and Moore, Clinically Oriented Anatomy$q$,253,'published',$q$cubital-fossa-superficial$q$,false from public.modules m where m.code='ANA 201a'
and not exists (select 1 from public.lessons x where x.module_id=m.id and x.position=253);
update public.lessons x set prerequisite_lesson_id=(select p.id from public.lessons p where p.module_id=x.module_id and p.position=252) where x.position=253 and x.module_id=(select id from public.modules where code='ANA 201a');
insert into public.lesson_sections (lesson_id,position,title,body,source,textbook_ref,videos,summary,checks,models,slides,status)
select x.id,1,$q$Superficial veins: cephalic, basilic and median cubital$q$,$q$## Superficial veins

The **dorsal venous network** on the back of the hand gives rise to two main veins.

### Cephalic vein

- Begins on the **lateral side** of the dorsal network, crosses the **anatomical snuffbox**.
- Ascends on the **lateral side** of the forearm and the **lateral side of the biceps**.
- Runs in the **deltopectoral groove** with the deltoid branch of the thoracoacromial artery.
- Pierces the **clavipectoral fascia** and drains into the **axillary vein**.

### Basilic vein

- Begins on the **medial side** of the dorsal network and ascends on the **medial** side of the forearm.
- Pierces the **deep fascia** about the middle of the arm, runs with the **medial cutaneous nerve of the forearm**.
- At the **lower border of teres major** it joins the **venae comitantes of the brachial artery** to form the **axillary vein**.

### Median cubital vein

Slants across the cubital fossa from the cephalic to the basilic vein, **superficial to the bicipital aponeurosis**. The aponeurosis protects the brachial artery and median nerve underneath. It is the usual site for **venepuncture**.

The **median vein of the forearm** drains the palm side of the forearm and ends in the median cubital or basilic vein.$q$,'both','',$q$[{"id": "zfmvc6IlvIQ", "title": "Veins of the upper limb", "channel": "Adel Bondok"}]$q$::jsonb,$q$The cephalic vein runs laterally and ends in the axillary vein through the clavipectoral fascia. The basilic vein runs medially and joins the brachial venae comitantes to form the axillary vein. The median cubital vein links them.$q$,$q$["I can trace the cephalic vein from hand to axillary vein", "I can trace the basilic vein and say where the axillary vein begins", "I know where the median cubital vein lies", "I know why the bicipital aponeurosis matters for venepuncture"]$q$::jsonb,'[]'::jsonb,$q$[{"id": "own-ul-vessels-v3", "kind": "slides", "note": "Handwritten notes: From the subclavian artery to the fingertips", "title": "Upper limb vessels"}]$q$::jsonb,'published'
from public.lessons x join public.modules m on m.id=x.module_id where m.code='ANA 201a' and x.position=253
and not exists (select 1 from public.lesson_sections e where e.lesson_id=x.id and e.position=1);
insert into public.lesson_sections (lesson_id,position,title,body,source,textbook_ref,videos,summary,checks,models,slides,status)
select x.id,2,$q$Deep veins, axillary and subclavian veins$q$,$q$## Deep veins and the axillary and subclavian veins

### Deep veins

Paired **venae comitantes** accompany the radial, ulnar and brachial arteries. They interconnect so that the artery's pulsations help venous return. Deep veins carry most of the blood from the muscles.

### Axillary vein

- Begins at the **lower border of teres major** (basilic vein joins the brachial venae comitantes).
- Lies **anteromedial** to the axillary artery.
- Receives the **cephalic vein** and tributaries matching the artery's branches.
- Ends at the **lateral border of the first rib**, where it becomes the subclavian vein.

### Subclavian vein

- Passes **in front of scalenus anterior** (the artery passes behind it).
- Joins the **internal jugular vein** behind the sternoclavicular joint to form the **brachiocephalic vein**. This junction is the **venous angle**. On the **left** it receives the **thoracic duct**; on the **right** the **right lymphatic duct**.

### Valves

Valves are present in both systems and are most numerous in deep veins.$q$,'both','',$q$[{"id": "zfmvc6IlvIQ", "title": "Veins of the upper limb", "channel": "Adel Bondok"}]$q$::jsonb,$q$Venae comitantes accompany each artery. The axillary vein starts at teres major and ends at the first rib. The subclavian vein lies in front of scalenus anterior and joins the internal jugular vein at the venous angle.$q$,$q$["I know where the axillary vein begins and ends", "I know its position relative to the axillary artery", "I know where the subclavian vein lies relative to scalenus anterior", "I know which duct joins at the left venous angle"]$q$::jsonb,'[]'::jsonb,$q$[{"id": "own-ul-vessels-v3", "kind": "slides", "note": "Handwritten notes: From the subclavian artery to the fingertips", "title": "Upper limb vessels"}]$q$::jsonb,'published'
from public.lessons x join public.modules m on m.id=x.module_id where m.code='ANA 201a' and x.position=253
and not exists (select 1 from public.lesson_sections e where e.lesson_id=x.id and e.position=2);
insert into public.lesson_sections (lesson_id,position,title,body,source,textbook_ref,videos,summary,checks,models,slides,status)
select x.id,3,$q$Clinical points: venepuncture and central lines$q$,$q$## Clinical points

### Venepuncture and cannulation

- **First choice:** median cubital vein. It is large, fixed by connective tissue and lies over the bicipital aponeurosis.
- **Second choice:** cephalic vein, easy to see but mobile.
- **Hazards:** the **median cubital** region has the brachial artery and median nerve deep to it, and cutaneous nerves (lateral and medial cutaneous nerves of the forearm) alongside the veins. Avoid deep needle insertion.
- **Extravasation** of drugs from a cannula can damage tissue; the dorsal hand veins are fragile.

### Cephalic vein cut-down

A reliable site for emergency access is the cephalic vein in the **deltopectoral groove**.

### Central lines

The **subclavian vein** can be catheterised under the clavicle. Complications: **pneumothorax** (the vein lies near the pleura), arterial puncture, thrombosis.

### Effort thrombosis

Repetitive arm use can compress the subclavian or axillary vein at the **thoracic outlet** (first rib, clavicle, scalenus anterior). It presents with swelling and distended veins of the arm.

### Mastectomy

Axillary lymph node dissection can injure the **axillary vein** and **long thoracic nerve** (winged scapula).$q$,'both','',$q$[{"id": "zfmvc6IlvIQ", "title": "Veins of the upper limb", "channel": "Adel Bondok"}]$q$::jsonb,$q$The median cubital vein is the usual venepuncture site. The deltopectoral groove gives access to the cephalic vein. Subclavian catheterisation risks pneumothorax, and thoracic outlet compression can cause venous thrombosis.$q$,$q$["I know the best vein for venepuncture and why", "I know the hazards deep to the median cubital vein", "I know a complication of subclavian vein catheterisation", "I can describe effort thrombosis"]$q$::jsonb,'[]'::jsonb,$q$[{"id": "own-ul-vessels-v3", "kind": "slides", "note": "Handwritten notes: From the subclavian artery to the fingertips", "title": "Upper limb vessels"}]$q$::jsonb,'published'
from public.lessons x join public.modules m on m.id=x.module_id where m.code='ANA 201a' and x.position=253
and not exists (select 1 from public.lesson_sections e where e.lesson_id=x.id and e.position=3);
insert into public.lessons (module_id,title,objectives,body,source_ref,position,status,thumb,is_sample)
select m.id,$q$Nerves of the upper limb: plexus branches, median, ulnar and radial$q$,array[$q$List the roots, trunks, divisions and cords of the brachial plexus$q$,$q$Name the branches that arise from each cord$q$,$q$Describe the course and motor supply of the musculocutaneous, axillary, radial, median and ulnar nerves$q$,$q$Match each nerve to its typical injury and deficit$q$],$q$## Nerves of the upper limb

The **brachial plexus** (C5 to T1) supplies every muscle of the limb except trapezius. Learn the plexus as a map: **roots, trunks, divisions, cords, branches**.
$q$,$q$AI-written for review; class slides and Moore, Clinically Oriented Anatomy$q$,254,'published',$q$brachial-plexus-diagram$q$,false from public.modules m where m.code='ANA 201a'
and not exists (select 1 from public.lessons x where x.module_id=m.id and x.position=254);
update public.lessons x set prerequisite_lesson_id=(select p.id from public.lessons p where p.module_id=x.module_id and p.position=253) where x.position=254 and x.module_id=(select id from public.modules where code='ANA 201a');
insert into public.lesson_sections (lesson_id,position,title,body,source,textbook_ref,videos,summary,checks,models,slides,status)
select x.id,1,$q$The brachial plexus map: roots, trunks, divisions, cords$q$,$q$## The brachial plexus map

**Roots:** ventral rami of **C5, C6, C7, C8, T1**.

**Trunks:** **upper** (C5, C6), **middle** (C7), **lower** (C8, T1).

**Divisions:** each trunk splits into an **anterior** and a **posterior** division (three of each).

**Cords** (named from their relation to the **second part of the axillary artery**):
- **Lateral cord:** anterior divisions of the upper and middle trunks.
- **Medial cord:** anterior division of the lower trunk.
- **Posterior cord:** all three posterior divisions.

### Branches

- **Roots:** dorsal scapular nerve (C5), long thoracic nerve (C5, C6, C7).
- **Upper trunk:** suprascapular nerve, nerve to subclavius.
- **Lateral cord:** lateral pectoral, **musculocutaneous**, lateral root of the median.
- **Medial cord:** medial pectoral, medial cutaneous nerve of the arm, medial cutaneous nerve of the forearm, **ulnar**, medial root of the median.
- **Posterior cord:** upper subscapular, thoracodorsal, lower subscapular, **axillary**, **radial**.

Mnemonic for the terminal branches: **M**usculocutaneous, **A**xillary, **R**adial, **M**edian, **U**lnar.$q$,'both','',$q$[{"id": "EgPAzZiIDxk", "title": "Brachial plexus", "channel": "Adel Bondok"}]$q$::jsonb,$q$Five roots form three trunks, six divisions and three cords. The lateral cord gives the musculocutaneous nerve, the medial cord the ulnar nerve, the posterior cord the axillary and radial nerves, and both lateral and medial cords the median nerve.$q$,$q$["I can name the roots, trunks and cords", "I know why the cords have their names", "I can list the branches of each cord", "I can name the five terminal branches"]$q$::jsonb,'[]'::jsonb,$q$[{"id": "own-brachial-nerves-v3", "kind": "slides", "note": "Handwritten notes: Brachial plexus and its branches", "title": "Brachial plexus and nerves"}, {"id": "1YYXxBlGo1rD8gYmnwtiBnsLjeZYryJjD", "kind": "slides", "note": "Class slides: brachial plexus", "title": "Brachial plexus (class slides)"}]$q$::jsonb,'published'
from public.lessons x join public.modules m on m.id=x.module_id where m.code='ANA 201a' and x.position=254
and not exists (select 1 from public.lesson_sections e where e.lesson_id=x.id and e.position=1);
insert into public.lesson_sections (lesson_id,position,title,body,source,textbook_ref,videos,summary,checks,models,slides,status)
select x.id,2,$q$Musculocutaneous, axillary and radial nerves$q$,$q$## Musculocutaneous, axillary and radial nerves

### Musculocutaneous nerve (C5, C6, C7)

- From the **lateral cord**. Pierces **coracobrachialis**.
- Supplies the **anterior compartment of the arm**: coracobrachialis, biceps brachii, brachialis.
- Continues as the **lateral cutaneous nerve of the forearm**.

### Axillary nerve (C5, C6)

- From the **posterior cord**. Passes through the **quadrangular space** with the posterior circumflex humeral artery.
- Wraps the **surgical neck of the humerus**.
- Supplies **deltoid** and **teres minor**, and the skin over the lower deltoid (**regimental badge area**) through the upper lateral cutaneous nerve of the arm.

### Radial nerve (C5 to T1)

- Largest branch of the **posterior cord**. Runs behind the axillary artery, then in the **radial groove** with the profunda brachii artery.
- Supplies **triceps**, anconeus, and the extensors of the forearm.
- Pierces the lateral intermuscular septum, passes in front of the lateral epicondyle and divides into the **superficial** (sensory) and **deep** (posterior interosseous, motor) branches.
- The deep branch pierces **supinator**.

### Injuries

- **Axillary nerve:** dislocated shoulder or surgical neck fracture. Deltoid weakness, loss of abduction beyond 15 degrees, numb badge area.
- **Radial nerve in the groove:** midshaft humerus fracture. **Wrist drop**; triceps is spared because its branches leave higher.$q$,'both','',$q$[{"id": "Q2Ish-u6dy8", "title": "Ulnar, median and radial nerves", "channel": "Adel Bondok"}]$q$::jsonb,$q$The musculocutaneous nerve supplies the anterior arm. The axillary nerve passes the quadrangular space and supplies deltoid and teres minor. The radial nerve runs in the radial groove and supplies all extensors; groove injury causes wrist drop.$q$,$q$["I know the muscles supplied by the musculocutaneous nerve", "I know the structures in the quadrangular space", "I know the course of the radial nerve", "I can describe wrist drop and why triceps is spared"]$q$::jsonb,'[]'::jsonb,$q$[{"id": "own-brachial-nerves-v3", "kind": "slides", "note": "Handwritten notes: Brachial plexus and its branches", "title": "Brachial plexus and nerves"}]$q$::jsonb,'published'
from public.lessons x join public.modules m on m.id=x.module_id where m.code='ANA 201a' and x.position=254
and not exists (select 1 from public.lesson_sections e where e.lesson_id=x.id and e.position=2);
insert into public.lesson_sections (lesson_id,position,title,body,source,textbook_ref,videos,summary,checks,models,slides,status)
select x.id,3,$q$Median and ulnar nerves$q$,$q$## Median and ulnar nerves

### Median nerve (C6 to T1)

- Formed by the **lateral and medial roots** that embrace the third part of the axillary artery.
- Arm: crosses the brachial artery from **lateral to medial** near the middle of the arm. No branches in the arm.
- Forearm: passes between the two heads of **pronator teres** and gives the **anterior interosseous nerve**. Supplies the flexor muscles except **flexor carpi ulnaris** and the medial half of **flexor digitorum profundus**.
- Wrist: passes through the **carpal tunnel**.
- Hand: the **LOAF** muscles (**L**ateral two lumbricals, **O**pponens pollicis, **A**bductor pollicis brevis, **F**lexor pollicis brevis, superficial head).
- Skin: lateral palm, lateral three and a half fingers, and the tips and nail beds dorsally.

### Ulnar nerve (C8, T1)

- From the **medial cord**. Passes behind the **medial epicondyle** (the funny bone), then between the two heads of **flexor carpi ulnaris**.
- Forearm: supplies flexor carpi ulnaris and the medial half of flexor digitorum profundus.
- Hand: enters through the **Guyon canal**, supplies the **hypothenar muscles**, the **medial two lumbricals**, the **interossei**, **adductor pollicis** and **deep head of flexor pollicis brevis**.
- Skin: the medial one and a half fingers and the medial palm and back of the hand.

### Injuries

- **Median:** carpal tunnel syndrome (thenar wasting, loss of thumb opposition); high lesion gives the **hand of benediction** and **ape hand**.
- **Ulnar:** medial epicondyle injury gives the **claw hand** and a positive **Froment sign**.$q$,'both','',$q$[{"id": "Q2Ish-u6dy8", "title": "Ulnar, median and radial nerves", "channel": "Adel Bondok"}, {"id": "VYK3OXUD-xs", "title": "Upper limb nerves quiz", "channel": "Adel Bondok"}]$q$::jsonb,$q$The median nerve passes through the carpal tunnel and supplies LOAF muscles. The ulnar nerve passes behind the medial epicondyle and through Guyon canal and supplies most hand muscles. Their injuries cause ape hand and claw hand.$q$,$q$["I can name the LOAF muscles", "I know where the median nerve is compressed", "I know where the ulnar nerve is vulnerable", "I can describe the sign of each injury"]$q$::jsonb,'[]'::jsonb,$q$[{"id": "own-nerve-injuries-v3", "kind": "slides", "note": "Handwritten notes: Nerve injuries of the upper limb", "title": "Nerve injuries"}, {"id": "1P4OIkO804JSC3Vmm6v29PXcipG-Vtgo5", "kind": "slides", "note": "Class slides: lymphatics, dermatomes, myotomes, cutaneous nerves", "title": "Dermatomes and cutaneous nerves (class slides)"}]$q$::jsonb,'published'
from public.lessons x join public.modules m on m.id=x.module_id where m.code='ANA 201a' and x.position=254
and not exists (select 1 from public.lesson_sections e where e.lesson_id=x.id and e.position=3);
insert into public.lesson_sections (lesson_id,position,title,body,source,textbook_ref,videos,summary,checks,models,slides,status)
select x.id,4,$q$Which nerve is injured? A clinical summary$q$,$q$## Which nerve is injured?

| Site of injury | Nerve | Typical deficit |
|---|---|---|
| Upper trunk (C5, C6), birth or fall | Erb palsy | **Waiter's tip** posture: shoulder adducted and medially rotated, elbow extended, forearm pronated |
| Lower trunk (C8, T1), hanging by the arm | Klumpke palsy | **Claw hand**, Horner syndrome possible |
| Mastectomy or stab to the chest wall | Long thoracic | **Winged scapula** (serratus anterior) |
| Surgical neck of humerus | Axillary | Weak abduction, numb badge area |
| Midshaft humerus | Radial | **Wrist drop** |
| Supracondylar fracture | Median (anterior interosseous) | Cannot make the OK sign |
| Carpal tunnel | Median | Thenar wasting, numb lateral three and a half fingers |
| Medial epicondyle | Ulnar | **Claw hand**, loss of finger abduction and adduction |
| Wrist cut | Ulnar or median | Hand weakness plus sensory loss in that nerve's skin |

### Bedside tests

- **Median:** ask for thumb opposition and the OK sign.
- **Ulnar:** **Froment sign** (paper pinch, flexion of the thumb tip), cross the fingers.
- **Radial:** extend the wrist and fingers against resistance.
- **Axillary:** abduct the arm; test the badge skin.$q$,'both','',$q$[{"id": "VYK3OXUD-xs", "title": "Upper limb nerves quiz", "channel": "Adel Bondok"}]$q$::jsonb,$q$Match the site of injury to the nerve and the deficit: Erb for upper trunk, Klumpke for lower trunk, axillary at the surgical neck, radial in the groove, median at the wrist and elbow, ulnar at the medial epicondyle.$q$,$q$["I can match each injury site to its nerve", "I can describe waiter's tip and claw hand", "I know the bedside test for each nerve", "I know why a midshaft humerus fracture spares triceps"]$q$::jsonb,'[]'::jsonb,$q$[{"id": "own-nerve-injuries-v3", "kind": "slides", "note": "Handwritten notes: Nerve injuries of the upper limb", "title": "Nerve injuries"}]$q$::jsonb,'published'
from public.lessons x join public.modules m on m.id=x.module_id where m.code='ANA 201a' and x.position=254
and not exists (select 1 from public.lesson_sections e where e.lesson_id=x.id and e.position=4);
update public.lessons x set prerequisite_lesson_id=(select p.id from public.lessons p where p.module_id=x.module_id and p.position=254) where x.position=255 and x.module_id=(select id from public.modules where code='ANA 201a');
