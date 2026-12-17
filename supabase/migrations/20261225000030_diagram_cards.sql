-- Diagram flashcards: labeled and label-free image pairs for visual recall.
create table if not exists public.diagram_cards (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  position int not null default 0,
  title text not null,
  labeled text not null,
  unlabeled text not null,
  created_at timestamptz not null default now(),
  unique (lesson_id, labeled)
);
create index if not exists diagram_cards_lesson_idx on public.diagram_cards(lesson_id, position);
alter table public.diagram_cards enable row level security;
drop policy if exists diagram_cards_read on public.diagram_cards;
create policy diagram_cards_read on public.diagram_cards for select to authenticated using (true);

insert into public.diagram_cards (lesson_id, position, title, labeled, unlabeled)
select l.id, v.ord, v.title, v.img, 'nl-' || v.img
from (values
(10,0,'Anatomical position, planes and directions','planes-directions'),
(20,1,'Movements at joints','body-movements'),
(50,2,'A typical spinal nerve','spinal-nerve'),
(60,3,'Regions of the upper limb','ul-regions'),
(60,4,'Axilla, cubital fossa and carpal tunnel','ul-axilla-cubital-carpal'),
(70,5,'The clavicle: views','clavicle-views'),
(70,6,'The clavicle: ligaments and conoid tubercle','clavicle-conoid'),
(80,7,'The scapula','scapula'),
(90,8,'Humerus: proximal end','humerus-proximal'),
(90,9,'Humerus: posterior surface','humerus-posterior'),
(90,10,'Humerus: distal end','humerus-distal'),
(100,11,'Bones of the elbow','elbow-bones'),
(100,12,'Carpal bones: palmar view','wrist-bones-palmar'),
(100,13,'Carpal bones: dorsal view','wrist-bones-dorsal'),
(110,14,'Pectoralis major','pec-major'),
(110,15,'Trapezius and deltoid','trapezius-deltoid'),
(110,16,'Muscles of the back','back-muscles'),
(120,17,'Rotator cuff muscles','rotator-cuff'),
(130,18,'The axilla: walls','axilla-walls'),
(140,19,'Contents of the axilla','axilla-contents'),
(140,20,'Apex of the axilla','axilla-apex'),
(140,21,'Structures at the apex of the axilla','axilla-apex-structures'),
(140,22,'Parts of the axillary artery','axillary-artery-parts'),
(160,23,'Scapular anastomosis in colour','scapular-anastomosis-colour'),
(160,24,'Suprascapular vessels','suprascapular-vessels'),
(170,25,'Anterior muscles of the arm','arm-anterior-muscles'),
(170,26,'Triceps brachii','triceps'),
(180,27,'Ligaments of the elbow','elbow-ligaments'),
(180,28,'Lateral ligaments of the elbow','elbow-ligaments-lateral'),
(180,29,'The elbow joint opened','elbow-opened'),
(190,30,'Cubital fossa: deep','cubital-fossa-deep'),
(190,31,'Veins of the cubital fossa','cubital-veins'),
(200,32,'Forearm: superficial anterior muscles','forearm-anterior-superficial'),
(220,33,'Ligaments of the wrist','wrist-ligaments'),
(220,34,'Flexor retinaculum','carpal-tunnel-retinaculum'),
(220,35,'Carpal tunnel in cross section','carpal-tunnel-section'),
(220,36,'Carpal tunnel syndrome','carpal-tunnel-syndrome'),
(220,37,'Colles fracture','colles-fracture'),
(230,38,'Thenar muscles','hand-thenar-muscles'),
(230,39,'Hypothenar muscles','hand-hypothenar-muscles'),
(230,40,'Interossei of the hand','hand-interossei'),
(230,41,'Interossei: DAB and PAD','hand-interossei-dab-pad'),
(230,42,'Adductor pollicis','adductor-pollicis'),
(240,43,'Claw hand','claw-hand'),
(240,44,'Nerve lesions of the hand','nerve-lesion-hands'),
(240,45,'Erb palsy','erbs-palsy'),
(250,46,'Lymphatics of the upper limb','lymph-upper-limb'),
(260,47,'Dermatomes of the upper limb','dermatomes-upper-limb')
) as v(pos, ord, title, img)
join public.modules m on m.code = 'ANA 201a'
join public.lessons l on l.module_id = m.id and l.position = v.pos
on conflict do nothing;
