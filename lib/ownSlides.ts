// Study decks written for the app (PDF and cover in public/own). Each topic holds at least three.
export type OwnDeck = { id: string; module: string; topic: string; title: string; sub: string; sort: number };
export const OWN_DECKS: OwnDeck[] = [
 {
  "id": "own-phs201a-what-physiology-is-v1",
  "module": "PHS 201a",
  "topic": "Introduction to physiology and body fluids",
  "title": "What physiology is",
  "sub": "Written notes, 7 slides",
  "sort": 10.0
 },
 {
  "id": "own-phs201a-homeostasis-v1",
  "module": "PHS 201a",
  "topic": "Homeostasis and control systems",
  "title": "Homeostasis and control",
  "sub": "Written notes, 8 slides",
  "sort": 10.1
 },
 {
  "id": "own-phs201a-cell-membrane-v1",
  "module": "PHS 201a",
  "topic": "The cell membrane",
  "title": "The cell membrane",
  "sub": "Written notes, 7 slides",
  "sort": 10.2
 },
 {
  "id": "own-phs201a-cytoplasm-organelles-v1",
  "module": "PHS 201a",
  "topic": "Cell organelles and the cytoskeleton",
  "title": "Cytoplasm and organelles",
  "sub": "Written notes, 7 slides",
  "sort": 10.3
 },
 {
  "id": "own-phs201a-diffusion-v1",
  "module": "PHS 201a",
  "topic": "Passive transport: diffusion, osmosis and facilitated diffusion",
  "title": "Diffusion",
  "sub": "Written notes, 8 slides",
  "sort": 10.4
 },
 {
  "id": "own-phs201a-osmosis-oedema-v1",
  "module": "PHS 201a",
  "topic": "Osmosis, tonicity and intravenous fluids",
  "title": "Osmosis and oedema",
  "sub": "Written notes, 8 slides",
  "sort": 10.5
 },
 {
  "id": "own-phs201a-active-transport-v1",
  "module": "PHS 201a",
  "topic": "Active transport and the sodium pump",
  "title": "Active transport",
  "sub": "Written notes, 7 slides",
  "sort": 10.6
 },
 {
  "id": "own-sciatic-nerve-v3",
  "module": "ANA 201b",
  "topic": "The sciatic nerve and its divisions",
  "title": "The sciatic nerve",
  "sub": "The largest nerve in the body, from buttock to knee",
  "sort": 5020
 },
 {
  "id": "own-femoral-obturator-nerves-v3",
  "module": "ANA 201b",
  "topic": "Femoral and obturator nerves",
  "title": "Femoral and obturator nerves",
  "sub": "The two big nerves of the lumbar plexus in the thigh",
  "sort": 5021
 },
 {
  "id": "own-common-fibular-foot-drop-v3",
  "module": "ANA 201b",
  "topic": "Foot drop and the fibular nerve",
  "title": "Common fibular nerve and foot drop",
  "sub": "The nerve most often injured in the lower limb",
  "sort": 5022
 },
 {
  "id": "own-varicose-dvt-v3",
  "module": "ANA 201b",
  "topic": "Varicose veins and DVT",
  "title": "Varicose veins and deep vein thrombosis",
  "sub": "When the venous return of the leg fails",
  "sort": 5023
 },
 {
  "id": "own-hip-fractures-dislocations-v3",
  "module": "ANA 201b",
  "topic": "Hip fractures and dislocations",
  "title": "Hip fractures and dislocations",
  "sub": "Injuries of the hip joint in the old and the young",
  "sort": 5024
 },
 {
  "id": "own-ankle-ligaments-sprains-v3",
  "module": "ANA 201b",
  "topic": "Ankle ligaments and sprains",
  "title": "Ankle ligaments and sprains",
  "sub": "The most common sports injury in the lower limb",
  "sort": 5025
 },
 {
  "id": "own-leg-compartment-syndrome-v3",
  "module": "ANA 201b",
  "topic": "Leg compartment syndrome",
  "title": "Compartment syndrome of the leg",
  "sub": "Why tight fascia is dangerous after injury",
  "sort": 5026
 },
 {
  "id": "own-gait-lower-limb-v3",
  "module": "ANA 201b",
  "topic": "Gait and the lower limb in walking",
  "title": "Gait and the lower limb in walking",
  "sub": "How the muscles and joints work together",
  "sort": 5027
 },
 {
  "id": "own-knee-injuries-examination-v3",
  "module": "ANA 201b",
  "topic": "Knee injuries and examination",
  "title": "Knee injuries and examination",
  "sub": "From the unhappy triad to Baker's cyst",
  "sort": 5028
 },
 {
  "id": "own-adductors-medial-thigh-v3",
  "module": "ANA 201b",
  "topic": "Adductors of the thigh",
  "title": "The adductor muscles of the thigh",
  "sub": "Medial compartment, nerves and actions",
  "sort": 5029
 },
 {
  "id": "own-ll-reflexes-muscle-testing-v3",
  "module": "ANA 201b",
  "topic": "Reflexes and muscle testing",
  "title": "Lower limb reflexes and testing",
  "sub": "Linking spinal levels to movements",
  "sort": 5030
 },
 {
  "id": "own-ll-imaging-xray-mri-v3",
  "module": "ANA 201b",
  "topic": "Imaging the lower limb: X-ray, CT and MRI",
  "title": "Imaging the lower limb",
  "sub": "Reading the common films",
  "sort": 5031
 },
 {
  "id": "own-brachial-roots-v3",
  "module": "ANA 201a",
  "topic": "Brachial plexus",
  "title": "Brachial plexus: roots to branches",
  "sub": "How the plexus is built, level by level",
  "sort": 5000
 },
 {
  "id": "own-brachial-nerves-v3",
  "module": "ANA 201a",
  "topic": "Brachial plexus",
  "title": "The five terminal nerves",
  "sub": "Course, muscles and skin of each",
  "sort": 5001
 },
 {
  "id": "own-brachial-injuries-v3",
  "module": "ANA 201a",
  "topic": "Brachial plexus",
  "title": "Brachial plexus injuries",
  "sub": "Erb, Klumpke and single nerve lesions",
  "sort": 5002
 },
 {
  "id": "own-cubital-boundaries-v3",
  "module": "ANA 201a",
  "topic": "Elbow and cubital fossa",
  "title": "Cubital fossa: boundaries and contents",
  "sub": "The triangle in front of the elbow",
  "sort": 5003
 },
 {
  "id": "own-cubital-veins-v3",
  "module": "ANA 201a",
  "topic": "Elbow and cubital fossa",
  "title": "Veins of the arm and venepuncture",
  "sub": "Cephalic, basilic and median cubital",
  "sort": 5004
 },
 {
  "id": "own-elbow-joint-v3",
  "module": "ANA 201a",
  "topic": "Elbow and cubital fossa",
  "title": "The elbow joint",
  "sub": "Ligaments and common problems",
  "sort": 5005
 },
 {
  "id": "own-axilla-walls-v3",
  "module": "ANA 201a",
  "topic": "Axilla",
  "title": "Axilla: shape and walls",
  "sub": "A pyramid under the shoulder",
  "sort": 5006
 },
 {
  "id": "own-axilla-contents-v3",
  "module": "ANA 201a",
  "topic": "Axilla",
  "title": "Contents of the axilla",
  "sub": "Vessels, nerves and lymph nodes",
  "sort": 5007
 },
 {
  "id": "own-axillary-artery-v3",
  "module": "ANA 201a",
  "topic": "Axilla",
  "title": "Axillary artery",
  "sub": "Three parts, six branches",
  "sort": 5008
 },
 {
  "id": "own-forearm-compartments-v3",
  "module": "ANA 201a",
  "topic": "Forearm, wrist and hand",
  "title": "Forearm compartments",
  "sub": "Flexors in front, extensors behind",
  "sort": 5009
 },
 {
  "id": "own-carpal-tunnel-v3",
  "module": "ANA 201a",
  "topic": "Forearm, wrist and hand",
  "title": "Carpal tunnel",
  "sub": "Contents and carpal tunnel syndrome",
  "sort": 5010
 },
 {
  "id": "own-wrist-fractures-v3",
  "module": "ANA 201a",
  "topic": "Forearm, wrist and hand",
  "title": "Wrist bones and fractures",
  "sub": "Carpal bones, scaphoid and Colles",
  "sort": 5011
 },
 {
  "id": "own-femoral-triangle-v3",
  "module": "ANA 201b",
  "topic": "Femoral region",
  "title": "Femoral triangle",
  "sub": "Boundaries and contents",
  "sort": 5012
 },
 {
  "id": "own-femoral-canal-hernia-v3",
  "module": "ANA 201b",
  "topic": "Femoral region",
  "title": "Femoral sheath, canal and hernia",
  "sub": "From the sheath to the femoral ring",
  "sort": 5013
 },
 {
  "id": "own-adductor-canal-profunda-v3",
  "module": "ANA 201b",
  "topic": "Femoral region",
  "title": "Adductor canal and profunda femoris",
  "sub": "The mid thigh passage and the deep artery",
  "sort": 5014
 },
 {
  "id": "own-lower-limb-arteries-v3",
  "module": "ANA 201b",
  "topic": "Vessels of the lower limb",
  "title": "Arteries of the lower limb",
  "sub": "From the groin to the foot",
  "sort": 5015
 },
 {
  "id": "own-lower-limb-veins-v3",
  "module": "ANA 201b",
  "topic": "Vessels of the lower limb",
  "title": "Veins of the lower limb",
  "sub": "Superficial, deep and perforating",
  "sort": 5016
 },
 {
  "id": "own-lower-limb-lymph-v3",
  "module": "ANA 201b",
  "topic": "Vessels of the lower limb",
  "title": "Lymph drainage and anastomoses",
  "sub": "Nodes of the groin and back-up circulation",
  "sort": 5017
 },
 {
  "id": "own-fascia-lata-saphenous-v3",
  "module": "ANA 201b",
  "topic": "Fascia lata, iliotibial tract and saphenous opening",
  "title": "Fascia lata and the saphenous opening",
  "sub": "The deep wrapping of the thigh",
  "sort": 5018
 },
 {
  "id": "own-ll-anastomoses-v3",
  "module": "ANA 201b",
  "topic": "Anastomoses of the lower limb",
  "title": "Anastomoses of the lower limb",
  "sub": "The back-up circulation around the hip and the knee",
  "sort": 5019
 },
 {
  "id": "own-clavicle-v3",
  "module": "ANA 201a",
  "topic": "Clavicle",
  "title": "The clavicle",
  "sub": "Shape, joints, muscles and fractures",
  "sort": 5018
 },
 {
  "id": "own-scapula-v3",
  "module": "ANA 201a",
  "topic": "Scapula",
  "title": "The scapula",
  "sub": "Landmarks, muscles and shoulder blade problems",
  "sort": 5019
 },
 {
  "id": "own-humerus-v3",
  "module": "ANA 201a",
  "topic": "Humerus",
  "title": "The humerus",
  "sub": "Landmarks, fractures and the nerves they injure",
  "sort": 5020
 },
 {
  "id": "own-forearm-bones-v3",
  "module": "ANA 201a",
  "topic": "Bones of the forearm and hand",
  "title": "Bones of the forearm",
  "sub": "Radius, ulna and the radioulnar joints",
  "sort": 5021
 },
 {
  "id": "own-hand-bones-v3",
  "module": "ANA 201a",
  "topic": "Bones of the forearm and hand",
  "title": "Bones and joints of the hand",
  "sub": "Carpals, metacarpals, phalanges and thumb movements",
  "sort": 5022
 },
 {
  "id": "own-shoulder-muscles-v3",
  "module": "ANA 201a",
  "topic": "Shoulder and pectoral region",
  "title": "Muscles of the shoulder",
  "sub": "Rotator cuff, deltoid and the muscles of the shoulder girdle",
  "sort": 5023
 },
 {
  "id": "own-pectoral-region-v3",
  "module": "ANA 201a",
  "topic": "Shoulder and pectoral region",
  "title": "Pectoral region and the breast",
  "sub": "Muscles, fascia, breast and lymph drainage",
  "sort": 5024
 },
 {
  "id": "own-intro-anatomy-v3",
  "module": "ANA 201a",
  "topic": "Introduction",
  "title": "Introduction to human anatomy",
  "sub": "The anatomical position, planes, terms and movements",
  "sort": 5025
 },
 {
  "id": "own-skin-fascia-bone-v3",
  "module": "ANA 201a",
  "topic": "Fundamentals: skin, fascia and bone",
  "title": "Skin, fascia and bone",
  "sub": "The covering, the packing and the frame",
  "sort": 5026
 },
 {
  "id": "own-joints-muscles-v3",
  "module": "ANA 201a",
  "topic": "Fundamentals: joints and muscles",
  "title": "Joints and muscles",
  "sub": "How bones meet and how they move",
  "sort": 5027
 },
 {
  "id": "own-nerves-vessels-lymph-v3",
  "module": "ANA 201a",
  "topic": "Fundamentals: nerves, vessels and lymphatics",
  "title": "Nerves, vessels and lymphatics",
  "sub": "The wiring and plumbing of the limbs",
  "sort": 5028
 },
 {
  "id": "own-upper-limb-intro-v3",
  "module": "ANA 201a",
  "topic": "Introduction to the upper limb",
  "title": "Introduction to the upper limb",
  "sub": "Regions, bones and the plan of the limb",
  "sort": 5029
 },
 {
  "id": "own-shoulder-joints-v3",
  "module": "ANA 201a",
  "topic": "Shoulder joints",
  "title": "The shoulder joints",
  "sub": "Glenohumeral, acromioclavicular and sternoclavicular",
  "sort": 5030
 },
 {
  "id": "own-scapular-anastomosis-v3",
  "module": "ANA 201a",
  "topic": "Scapular anastomosis",
  "title": "The scapular anastomosis",
  "sub": "How the blood finds a way around the shoulder",
  "sort": 5031
 },
 {
  "id": "own-arm-muscles-v3",
  "module": "ANA 201a",
  "topic": "Muscles of the arm and the brachial artery",
  "title": "Arm muscles and artery",
  "sub": "Flexors in front, extensor behind, one artery between",
  "sort": 5032
 },
 {
  "id": "own-forearm-anterior-v3",
  "module": "ANA 201a",
  "topic": "Anterior forearm muscles",
  "title": "Anterior forearm muscles",
  "sub": "The flexors and pronators in three layers",
  "sort": 5033
 },
 {
  "id": "own-forearm-posterior-v3",
  "module": "ANA 201a",
  "topic": "Posterior forearm muscles",
  "title": "Posterior forearm muscles",
  "sub": "The extensors and the supinator",
  "sort": 5034
 },
 {
  "id": "own-hand-muscles-v3",
  "module": "ANA 201a",
  "topic": "Intrinsic muscles of the hand",
  "title": "Intrinsic muscles of the hand",
  "sub": "Thenar, hypothenar, lumbricals and interossei",
  "sort": 5035
 },
 {
  "id": "own-nerve-injuries-v3",
  "module": "ANA 201a",
  "topic": "Upper limb nerve injuries",
  "title": "Upper limb nerve injuries",
  "sub": "Signs, sites and causes",
  "sort": 5036
 },
 {
  "id": "own-ul-vessels-v3",
  "module": "ANA 201a",
  "topic": "Arteries, veins and lymphatics of the upper limb",
  "title": "Upper limb vessels",
  "sub": "From the subclavian artery to the fingertips",
  "sort": 5037
 },
 {
  "id": "own-dermatomes-ul-v3",
  "module": "ANA 201a",
  "topic": "Dermatomes, myotomes and cutaneous nerves",
  "title": "Dermatomes and myotomes",
  "sub": "Mapping the skin and muscle supply of the upper limb",
  "sort": 5038
 },
 {
  "id": "own-ll-overview-v3",
  "module": "ANA 201b",
  "topic": "Overview of the lower limb",
  "title": "Overview and landmarks of the lower limb",
  "sub": "Regions, bones and the plan of the limb",
  "sort": 5100
 },
 {
  "id": "own-hip-bone-pelvis-v3",
  "module": "ANA 201b",
  "topic": "The hip bone and pelvis",
  "title": "The hip bone and bony pelvis",
  "sub": "Three bones fused into one, and the ring they form",
  "sort": 5101
 },
 {
  "id": "own-ilium-v3",
  "module": "ANA 201b",
  "topic": "The ilium",
  "title": "The ilium",
  "sub": "The wing of the hip bone",
  "sort": 5102
 },
 {
  "id": "own-ischium-v3",
  "module": "ANA 201b",
  "topic": "The ischium",
  "title": "The ischium",
  "sub": "The part you sit on",
  "sort": 5103
 },
 {
  "id": "own-pubis-v3",
  "module": "ANA 201b",
  "topic": "The pubis",
  "title": "The pubis",
  "sub": "The front of the pelvis",
  "sort": 5104
 },
 {
  "id": "own-femur-v3",
  "module": "ANA 201b",
  "topic": "The femur",
  "title": "The femur",
  "sub": "The longest and strongest bone",
  "sort": 5105
 },
 {
  "id": "own-leg-bones-v3",
  "module": "ANA 201b",
  "topic": "The leg bones together",
  "title": "The leg bones together: tibia, fibula and patella",
  "sub": "Two bones, one bone cap and the joints between them",
  "sort": 5106
 },
 {
  "id": "own-tibia-v3",
  "module": "ANA 201b",
  "topic": "The tibia",
  "title": "The tibia in detail",
  "sub": "The weight bearing bone of the leg",
  "sort": 5107
 },
 {
  "id": "own-fibula-v3",
  "module": "ANA 201b",
  "topic": "The fibula",
  "title": "The fibula in detail",
  "sub": "The slender lateral bone",
  "sort": 5108
 },
 {
  "id": "own-patella-v3",
  "module": "ANA 201b",
  "topic": "The patella",
  "title": "The patella",
  "sub": "The sesamoid bone of the knee",
  "sort": 5109
 },
 {
  "id": "own-foot-bones-v3",
  "module": "ANA 201b",
  "topic": "Bones of the foot",
  "title": "Bones of the foot",
  "sub": "Tarsals, metatarsals and phalanges",
  "sort": 5110
 },
 {
  "id": "own-hip-joint-v3",
  "module": "ANA 201b",
  "topic": "The hip joint",
  "title": "The hip joint",
  "sub": "A deep ball and socket built for weight",
  "sort": 5111
 },
 {
  "id": "own-anterior-thigh-v3",
  "module": "ANA 201b",
  "topic": "Muscles of the anterior thigh",
  "title": "Muscles of the anterior thigh",
  "sub": "The quadriceps, sartorius and the flexors of the hip",
  "sort": 5112
 },
 {
  "id": "own-gluteal-muscles-v3",
  "module": "ANA 201b",
  "topic": "The gluteal region: muscles",
  "title": "The gluteal region: muscles",
  "sub": "The hip movers and the stabilisers of the pelvis",
  "sort": 5113
 },
 {
  "id": "own-gluteal-nerves-vessels-v3",
  "module": "ANA 201b",
  "topic": "The gluteal region: nerves, vessels and injections",
  "title": "The gluteal region: nerves, vessels and injections",
  "sub": "What passes through the buttock and where to inject",
  "sort": 5114
 },
 {
  "id": "own-posterior-thigh-v3",
  "module": "ANA 201b",
  "topic": "Muscles of the posterior thigh",
  "title": "Muscles of the posterior thigh",
  "sub": "The hamstrings",
  "sort": 5115
 },
 {
  "id": "own-knee-bones-v3",
  "module": "ANA 201b",
  "topic": "The knee joint: bones and cartilage",
  "title": "The knee joint: bones and cartilage",
  "sub": "The largest joint in the body",
  "sort": 5116
 },
 {
  "id": "own-knee-ligaments-v3",
  "module": "ANA 201b",
  "topic": "Menisci and ligaments of the knee",
  "title": "Menisci and ligaments of the knee",
  "sub": "What keeps the knee stable",
  "sort": 5117
 },
 {
  "id": "own-popliteal-fossa-v3",
  "module": "ANA 201b",
  "topic": "The popliteal fossa",
  "title": "The popliteal fossa",
  "sub": "The diamond behind the knee",
  "sort": 5118
 },
 {
  "id": "own-ll-nerves-v3",
  "module": "ANA 201b",
  "topic": "Nerves of the lower limb",
  "title": "Nerves of the lower limb",
  "sub": "The whole supply in one view",
  "sort": 5119
 },
 {
  "id": "own-lumbar-plexus-v3",
  "module": "ANA 201b",
  "topic": "The lumbar plexus",
  "title": "The lumbar plexus",
  "sub": "Roots L1 to L4 in the psoas muscle",
  "sort": 5120
 },
 {
  "id": "own-sacral-plexus-v3",
  "module": "ANA 201b",
  "topic": "The sacral plexus",
  "title": "The sacral plexus",
  "sub": "Roots L4 to S4 on the piriformis",
  "sort": 5121
 },
 {
  "id": "own-leg-anterior-lateral-v3",
  "module": "ANA 201b",
  "topic": "Anterior and lateral compartments of the leg",
  "title": "Anterior and lateral compartments of the leg",
  "sub": "The dorsiflexors and the evertors",
  "sort": 5122
 },
 {
  "id": "own-leg-posterior-v3",
  "module": "ANA 201b",
  "topic": "The posterior compartment of the leg",
  "title": "The posterior compartment of the leg",
  "sub": "The calf: plantarflexors and invertors",
  "sort": 5123
 },
 {
  "id": "own-ankle-tibiofibular-v3",
  "module": "ANA 201b",
  "topic": "The tibiofibular joints and the ankle joint",
  "title": "The tibiofibular joints and the ankle joint",
  "sub": "A mortise that carries the whole body",
  "sort": 5124
 },
 {
  "id": "own-arches-foot-v3",
  "module": "ANA 201b",
  "topic": "The arches of the foot",
  "title": "The arches of the foot",
  "sub": "The spring that carries the body",
  "sort": 5125
 },
 {
  "id": "own-sole-foot-v3",
  "module": "ANA 201b",
  "topic": "The sole of the foot",
  "title": "The sole of the foot",
  "sub": "Four layers of muscle, two plantar nerves",
  "sort": 5126
 },
 {
  "id": "own-ll-dermatomes-v3",
  "module": "ANA 201b",
  "topic": "Dermatomes and cutaneous nerves of the lower limb",
  "title": "Dermatomes and cutaneous nerves of the lower limb",
  "sub": "Skin supply by segment and by nerve",
  "sort": 5127
 },
 {
  "id": "own-ll-surface-radiology-v3",
  "module": "ANA 201b",
  "topic": "Surface and radiological anatomy of the lower limb",
  "title": "Surface and radiological anatomy of the lower limb",
  "sub": "What you can feel and what you see on the film",
  "sort": 5128
 },
 {
  "id": "own-ana203-epithelium-features-v3",
  "module": "ANA 203",
  "topic": "Epithelium: features and classification",
  "title": "Epithelium: features and classification",
  "sub": "How to recognise and name any epithelium",
  "sort": 6001
 },
 {
  "id": "own-ana203-simple-epithelia-v3",
  "module": "ANA 203",
  "topic": "Simple epithelia",
  "title": "Simple epithelia",
  "sub": "One layer of cells: squamous, cuboidal, columnar and pseudostratified",
  "sort": 6002
 },
 {
  "id": "own-ana203-stratified-epithelia-v3",
  "module": "ANA 203",
  "topic": "Stratified epithelia and transitional epithelium",
  "title": "Stratified and transitional epithelia",
  "sub": "Built for friction and stretch",
  "sort": 6003
 },
 {
  "id": "own-ana203-glandular-epithelium-v3",
  "module": "ANA 203",
  "topic": "Glandular epithelium",
  "title": "Glandular epithelium",
  "sub": "Exocrine, endocrine, serous, mucous and mixed glands",
  "sort": 6004
 },
 {
  "id": "own-ana203-junctions-surface-v3",
  "module": "ANA 203",
  "topic": "Cell junctions and surface specialisations",
  "title": "Cell junctions and surface specialisations",
  "sub": "How epithelial cells stick, seal and talk",
  "sort": 6005
 },
 {
  "id": "own-ana203-intro-histology-v3",
  "module": "ANA 203",
  "topic": "Introduction to histology and the four basic tissues",
  "title": "Introduction to histology",
  "sub": "Tissues, stains and the four tissue families",
  "sort": 6006
 },
 {
  "id": "own-ana203-cell-cytoplasm-v3",
  "module": "ANA 203",
  "topic": "Cell theory and the cytoplasm",
  "title": "Cell theory and the cytoplasm",
  "sub": "Cell theory, organelles and the cell cycle",
  "sort": 6007
 },
 {
  "id": "own-ana203-cytoskeleton-cilia-v3",
  "module": "ANA 203",
  "topic": "Cytoskeleton, centrioles, cilia and microvilli",
  "title": "Cytoskeleton and cilia",
  "sub": "Filaments, motors, centrioles and surface projections",
  "sort": 6008
 },
 {
  "id": "own-ana203-ribosomes-er-golgi-v3",
  "module": "ANA 203",
  "topic": "Ribosomes, ER and Golgi apparatus",
  "title": "Ribosomes, ER and Golgi apparatus",
  "sub": "How a protein is made, packed and shipped",
  "sort": 6009
 },
 {
  "id": "own-ana203-mitochondria-lysosomes-v3",
  "module": "ANA 203",
  "topic": "Mitochondria and lysosomes",
  "title": "Mitochondria and lysosomes",
  "sub": "Energy, digestion and storage disease",
  "sort": 6010
 },
 {
  "id": "own-ana203-nucleus-v3",
  "module": "ANA 203",
  "topic": "The cell nucleus",
  "title": "The cell nucleus",
  "sub": "Envelope, chromatin, nucleolus and gene expression",
  "sort": 6011
 },
 {
  "id": "own-ana203-inclusions-membrane-v3",
  "module": "ANA 203",
  "topic": "Cell inclusions and the plasma membrane",
  "title": "Inclusions and membrane",
  "sub": "Stored products, membrane structure and transport",
  "sort": 6012
 },
 {
  "id": "own-ana203-ct-cells-fibres-v3",
  "module": "ANA 203",
  "topic": "Connective tissue: cells, fibres and ground substance",
  "title": "Connective tissue basics",
  "sub": "The three parts of every connective tissue",
  "sort": 6013
 },
 {
  "id": "own-ana203-ct-proper-adipose-v3",
  "module": "ANA 203",
  "topic": "Connective tissue proper and adipose tissue",
  "title": "Connective tissue proper",
  "sub": "Loose, dense and fat tissue",
  "sort": 6014
 },
 {
  "id": "own-ana203-cartilage-v3",
  "module": "ANA 203",
  "topic": "Cartilage",
  "title": "Cartilage",
  "sub": "Hyaline, elastic and fibrocartilage",
  "sort": 6015
 },
 {
  "id": "own-ana203-bone-v3",
  "module": "ANA 203",
  "topic": "Bone",
  "title": "Bone",
  "sub": "Matrix, cells, structure, ossification and disease",
  "sort": 6016
 },
 {
  "id": "own-ana203-blood-v3",
  "module": "ANA 203",
  "topic": "Blood and blood cells",
  "title": "Blood and blood cells",
  "sub": "Red cells, white cells, platelets and marrow",
  "sort": 6017
 },
 {
  "id": "own-ana203-skeletal-muscle-lm-v3",
  "module": "ANA 203",
  "topic": "Skeletal muscle: light microscopy",
  "title": "Skeletal muscle: light microscopy",
  "sub": "Fibres, wrappings, fibre types and the neuromuscular junction",
  "sort": 6018
 },
 {
  "id": "own-ana203-skeletal-muscle-em-v3",
  "module": "ANA 203",
  "topic": "Skeletal muscle: ultrastructure and contraction",
  "title": "Muscle ultrastructure",
  "sub": "Sarcomere, triad and the sliding filament",
  "sort": 6019
 },
 {
  "id": "own-ana203-cardiac-muscle-v3",
  "module": "ANA 203",
  "topic": "Cardiac muscle",
  "title": "Cardiac muscle",
  "sub": "Branching fibres, intercalated discs and Purkinje fibres",
  "sort": 6020
 },
 {
  "id": "own-ana203-smooth-muscle-v3",
  "module": "ANA 203",
  "topic": "Smooth muscle",
  "title": "Smooth muscle",
  "sub": "Spindle cells, dense bodies and where smooth muscle is found",
  "sort": 6021
 },
 {
  "id": "own-ana203-spindles-tendon-organs-v3",
  "module": "ANA 203",
  "topic": "Muscle spindles, tendon organs and clinical muscle histology",
  "title": "Spindles and muscle disease",
  "sub": "Stretch receptors, motor units and muscle disease",
  "sort": 6022
 },
 {
  "id": "own-ana203-neurons-glia-v3",
  "module": "ANA 203",
  "topic": "Nervous tissue: neurons and neuroglia",
  "title": "Nervous tissue: neurons and neuroglia",
  "sub": "Neuron structure, types and the glial cells",
  "sort": 6023
 },
 {
  "id": "own-ana203-nerves-ganglia-synapses-v3",
  "module": "ANA 203",
  "topic": "Nerves, ganglia and synapses",
  "title": "Nerves, ganglia and synapses",
  "sub": "Peripheral nerve, myelin, ganglia and the synapse",
  "sort": 6024
 },
 {
  "id": "own-e205-01-intro-v3",
  "module": "ANA 205",
  "topic": "Introduction to embryology",
  "title": "Introduction to embryology",
  "sub": "Periods, trimesters and the first eight weeks",
  "sort": 6100
 },
 {
  "id": "own-e205-02-spermatogenesis-v3",
  "module": "ANA 205",
  "topic": "Spermatogenesis",
  "title": "Spermatogenesis",
  "sub": "From germ cell to spermatid",
  "sort": 6101
 },
 {
  "id": "own-e205-03-sertoli-sperm-v3",
  "module": "ANA 205",
  "topic": "Sertoli cells and sperm",
  "title": "Sertoli cells and sperm",
  "sub": "The nurse cell and the finished sperm",
  "sort": 6102
 },
 {
  "id": "own-e205-04-oogenesis-v3",
  "module": "ANA 205",
  "topic": "Oogenesis",
  "title": "Oogenesis",
  "sub": "Egg formation and non-disjunction",
  "sort": 6103
 },
 {
  "id": "own-e205-05-ovarian-cycle-v3",
  "module": "ANA 205",
  "topic": "The ovarian cycle",
  "title": "The ovarian cycle",
  "sub": "Follicle, ovulation and corpus luteum",
  "sort": 6104
 },
 {
  "id": "own-e205-06-uterine-phases-v3",
  "module": "ANA 205",
  "topic": "Phases of the uterine cycle",
  "title": "Phases of the uterine cycle",
  "sub": "Menstrual, proliferative and secretory phases",
  "sort": 6105
 },
 {
  "id": "own-e205-07-cycle-hormones-v3",
  "module": "ANA 205",
  "topic": "Hormonal control",
  "title": "Hormonal control",
  "sub": "Who tells the ovary and uterus what to do",
  "sort": 6106
 },
 {
  "id": "own-e205-08-fertilization-v3",
  "module": "ANA 205",
  "topic": "Fertilization",
  "title": "Fertilization",
  "sub": "Sperm transport to the zygote",
  "sort": 6107
 },
 {
  "id": "own-e205-09-cleavage-v3",
  "module": "ANA 205",
  "topic": "Cleavage and the morula",
  "title": "Cleavage and the morula",
  "sub": "The first divisions of the zygote",
  "sort": 6108
 },
 {
  "id": "own-e205-10-blastocyst-v3",
  "module": "ANA 205",
  "topic": "The blastocyst",
  "title": "The blastocyst",
  "sub": "Inner cell mass, trophoblast and week one problems",
  "sort": 6109
 },
 {
  "id": "own-e205-11-implantation-v3",
  "module": "ANA 205",
  "topic": "Implantation",
  "title": "Implantation",
  "sub": "How the blastocyst settles into the uterine wall",
  "sort": 6110
 },
 {
  "id": "own-e205-12-bilaminar-disc-v3",
  "module": "ANA 205",
  "topic": "The bilaminar disc",
  "title": "The bilaminar disc",
  "sub": "Epiblast, hypoblast and the first villi",
  "sort": 6111
 },
 {
  "id": "own-e205-13-implantation-clinical-v3",
  "module": "ANA 205",
  "topic": "Implantation clinical",
  "title": "Implantation clinical",
  "sub": "hCG, ectopic pregnancy and assisted reproduction",
  "sort": 6112
 },
 {
  "id": "own-e205-14-gastrulation-v3",
  "module": "ANA 205",
  "topic": "Gastrulation",
  "title": "Gastrulation",
  "sub": "How the three germ layers appear",
  "sort": 6113
 },
 {
  "id": "own-e205-15-germ-layers-v3",
  "module": "ANA 205",
  "topic": "Germ layers",
  "title": "Germ layers",
  "sub": "What ectoderm, mesoderm and endoderm become",
  "sort": 6114
 },
 {
  "id": "own-e205-16-neurulation-v3",
  "module": "ANA 205",
  "topic": "Notochord and neurulation",
  "title": "Notochord and neurulation",
  "sub": "Notochord, neural tube and neural crest",
  "sort": 6115
 },
 {
  "id": "own-e205-17-neural-tube-defects-v3",
  "module": "ANA 205",
  "topic": "Neural tube defects",
  "title": "Neural tube defects",
  "sub": "When the neural tube fails to close",
  "sort": 6116
 },
 {
  "id": "own-e205-18-mesoderm-v3",
  "module": "ANA 205",
  "topic": "Divisions of the mesoderm",
  "title": "Divisions of the mesoderm",
  "sub": "Paraxial, intermediate and lateral plate",
  "sort": 6117
 },
 {
  "id": "own-e205-19-somites-v3",
  "module": "ANA 205",
  "topic": "Somites and their derivatives",
  "title": "Somites and their derivatives",
  "sub": "Sclerotome, myotome and dermatome",
  "sort": 6118
 },
 {
  "id": "own-e205-20-folding-v3",
  "module": "ANA 205",
  "topic": "Folding of the embryo",
  "title": "Folding of the embryo",
  "sub": "How a flat disc becomes a tube",
  "sort": 6119
 },
 {
  "id": "own-e205-21-weeks-3-4-v3",
  "module": "ANA 205",
  "topic": "Weeks 3 and 4",
  "title": "Weeks 3 and 4",
  "sub": "Day by day through weeks 3 and 4",
  "sort": 6120
 },
 {
  "id": "own-e205-22-fetal-period-v3",
  "module": "ANA 205",
  "topic": "The fetal period",
  "title": "The fetal period",
  "sub": "Weeks 9 to birth",
  "sort": 6121
 },
 {
  "id": "own-e205-23-fetal-membranes-v3",
  "module": "ANA 205",
  "topic": "Fetal membranes",
  "title": "Fetal membranes",
  "sub": "Amnion, yolk sac, allantois and chorion",
  "sort": 6122
 },
 {
  "id": "own-e205-24-placenta-v3",
  "module": "ANA 205",
  "topic": "The placenta",
  "title": "The placenta",
  "sub": "Villi, barrier and exchange",
  "sort": 6123
 },
 {
  "id": "own-e205-25-placental-abnormalities-v3",
  "module": "ANA 205",
  "topic": "Placental abnormalities",
  "title": "Placental abnormalities",
  "sub": "Praevia, abruption and accreta",
  "sort": 6124
 },
 {
  "id": "own-e205-26-cord-circulation-v3",
  "module": "ANA 205",
  "topic": "Cord and circulation",
  "title": "Cord and circulation",
  "sub": "The cord and the fetal shunts",
  "sort": 6125
 },
 {
  "id": "own-e205-27-twinning-v3",
  "module": "ANA 205",
  "topic": "Twinning",
  "title": "Twinning",
  "sub": "Monozygotic and dizygotic twins",
  "sort": 6126
 },
 {
  "id": "own-e205-28-limbs-v3",
  "module": "ANA 205",
  "topic": "Development of the limbs",
  "title": "Development of the limbs",
  "sub": "Buds, rays and rotation",
  "sort": 6127
 },
 {
  "id": "own-e205-29-teratology-v3",
  "module": "ANA 205",
  "topic": "Teratology",
  "title": "Teratology",
  "sub": "Critical periods and teratogenic drugs",
  "sort": 6128
 },
 {
  "id": "own-e205-30-torch-v3",
  "module": "ANA 205",
  "topic": "TORCH infections",
  "title": "TORCH infections",
  "sub": "Infections that harm the fetus",
  "sort": 6129
 },
 {
  "id": "own-e205-31-anomalies-v3",
  "module": "ANA 205",
  "topic": "Anomalies and syndromes",
  "title": "Anomalies and syndromes",
  "sub": "Chromosomal syndromes and prenatal diagnosis",
  "sort": 6130
 },
 {
  "id": "own-phs203-body-fluid-compartments-1-v2",
  "module": "PHS 203",
  "topic": "Body fluid compartments",
  "title": "Total body water and its compartments",
  "sub": "Written notes, 7 slides",
  "sort": 10.709999999999999
 },
 {
  "id": "own-phs203-body-fluid-compartments-2-v2",
  "module": "PHS 203",
  "topic": "Body fluid compartments",
  "title": "Composition of intracellular and extracellular fluid",
  "sub": "Written notes, 7 slides",
  "sort": 10.719999999999999
 },
 {
  "id": "own-phs203-body-fluid-compartments-3-v2",
  "module": "PHS 203",
  "topic": "Body fluid compartments",
  "title": "Measuring fluid volumes by dilution",
  "sub": "Written notes, 7 slides",
  "sort": 10.729999999999999
 },
 {
  "id": "own-phs203-body-fluid-compartments-4-v2",
  "module": "PHS 203",
  "topic": "Body fluid compartments",
  "title": "Fluid exchange between plasma and interstitial fluid",
  "sub": "Written notes, 7 slides",
  "sort": 10.739999999999998
 },
 {
  "id": "own-phs203-blood-what-it-is-and-what-it-does-1-v2",
  "module": "PHS 203",
  "topic": "Blood: what it is and what it does",
  "title": "Composition of blood",
  "sub": "Written notes, 7 slides",
  "sort": 20.71
 },
 {
  "id": "own-phs203-blood-what-it-is-and-what-it-does-2-v2",
  "module": "PHS 203",
  "topic": "Blood: what it is and what it does",
  "title": "Functions of blood",
  "sub": "Written notes, 7 slides",
  "sort": 20.72
 },
 {
  "id": "own-phs203-blood-what-it-is-and-what-it-does-3-v2",
  "module": "PHS 203",
  "topic": "Blood: what it is and what it does",
  "title": "Physical properties of blood",
  "sub": "Written notes, 7 slides",
  "sort": 20.73
 },
 {
  "id": "own-phs203-blood-what-it-is-and-what-it-does-4-v2",
  "module": "PHS 203",
  "topic": "Blood: what it is and what it does",
  "title": "Blood volume and its regulation",
  "sub": "Written notes, 7 slides",
  "sort": 20.74
 },
 {
  "id": "own-phs203-plasma-proteins-and-lymph-1-v2",
  "module": "PHS 203",
  "topic": "Plasma proteins and lymph",
  "title": "The plasma proteins",
  "sub": "Written notes, 7 slides",
  "sort": 30.71
 },
 {
  "id": "own-phs203-plasma-proteins-and-lymph-2-v2",
  "module": "PHS 203",
  "topic": "Plasma proteins and lymph",
  "title": "Functions of plasma proteins",
  "sub": "Written notes, 7 slides",
  "sort": 30.72
 },
 {
  "id": "own-phs203-plasma-proteins-and-lymph-3-v2",
  "module": "PHS 203",
  "topic": "Plasma proteins and lymph",
  "title": "Formation and composition of lymph",
  "sub": "Written notes, 7 slides",
  "sort": 30.73
 },
 {
  "id": "own-phs203-plasma-proteins-and-lymph-4-v2",
  "module": "PHS 203",
  "topic": "Plasma proteins and lymph",
  "title": "Lymph flow, lymph nodes and oedema",
  "sub": "Written notes, 7 slides",
  "sort": 30.74
 },
 {
  "id": "own-phs203-haemopoiesis-and-the-bone-marrow-1-v2",
  "module": "PHS 203",
  "topic": "Haemopoiesis and the bone marrow",
  "title": "Sites of blood cell formation",
  "sub": "Written notes, 7 slides",
  "sort": 40.71
 },
 {
  "id": "own-phs203-haemopoiesis-and-the-bone-marrow-2-v2",
  "module": "PHS 203",
  "topic": "Haemopoiesis and the bone marrow",
  "title": "Stem cells and cell lineages",
  "sub": "Written notes, 7 slides",
  "sort": 40.720000000000006
 },
 {
  "id": "own-phs203-haemopoiesis-and-the-bone-marrow-3-v2",
  "module": "PHS 203",
  "topic": "Haemopoiesis and the bone marrow",
  "title": "Growth factors and control of haemopoiesis",
  "sub": "Written notes, 7 slides",
  "sort": 40.730000000000004
 },
 {
  "id": "own-phs203-haemopoiesis-and-the-bone-marrow-4-v2",
  "module": "PHS 203",
  "topic": "Haemopoiesis and the bone marrow",
  "title": "Marrow examination and disorders of marrow failure",
  "sub": "Written notes, 7 slides",
  "sort": 40.74
 },
 {
  "id": "own-phs203-red-blood-cells-and-erythropoiesis-1-v2",
  "module": "PHS 203",
  "topic": "Red blood cells and erythropoiesis",
  "title": "Structure and normal values of the red cell",
  "sub": "Written notes, 7 slides",
  "sort": 50.71
 },
 {
  "id": "own-phs203-red-blood-cells-and-erythropoiesis-2-v2",
  "module": "PHS 203",
  "topic": "Red blood cells and erythropoiesis",
  "title": "Stages of erythropoiesis",
  "sub": "Written notes, 7 slides",
  "sort": 50.720000000000006
 },
 {
  "id": "own-phs203-red-blood-cells-and-erythropoiesis-3-v2",
  "module": "PHS 203",
  "topic": "Red blood cells and erythropoiesis",
  "title": "Regulation of erythropoiesis by erythropoietin",
  "sub": "Written notes, 7 slides",
  "sort": 50.730000000000004
 },
 {
  "id": "own-phs203-red-blood-cells-and-erythropoiesis-4-v2",
  "module": "PHS 203",
  "topic": "Red blood cells and erythropoiesis",
  "title": "Normal red cell values and the effect of age and altitude",
  "sub": "Written notes, 7 slides",
  "sort": 50.74
 },
 {
  "id": "own-phs203-haemoglobin-structure-and-oxygen-transpo-1-v2",
  "module": "PHS 203",
  "topic": "Haemoglobin structure and oxygen transport",
  "title": "Structure and types of haemoglobin",
  "sub": "Written notes, 7 slides",
  "sort": 60.71
 },
 {
  "id": "own-phs203-haemoglobin-structure-and-oxygen-transpo-2-v2",
  "module": "PHS 203",
  "topic": "Haemoglobin structure and oxygen transport",
  "title": "The oxygen dissociation curve",
  "sub": "Written notes, 7 slides",
  "sort": 60.720000000000006
 },
 {
  "id": "own-phs203-haemoglobin-structure-and-oxygen-transpo-3-v2",
  "module": "PHS 203",
  "topic": "Haemoglobin structure and oxygen transport",
  "title": "Shifts of the dissociation curve",
  "sub": "Written notes, 7 slides",
  "sort": 60.730000000000004
 },
 {
  "id": "own-phs203-haemoglobin-structure-and-oxygen-transpo-4-v2",
  "module": "PHS 203",
  "topic": "Haemoglobin structure and oxygen transport",
  "title": "Haemoglobin derivatives and abnormal haemoglobins",
  "sub": "Written notes, 7 slides",
  "sort": 60.74
 },
 {
  "id": "own-phs203-iron-vitamin-b12-and-haemoglobin-1-v2",
  "module": "PHS 203",
  "topic": "Iron, vitamin B12 and haemoglobin",
  "title": "Iron metabolism",
  "sub": "Written notes, 7 slides",
  "sort": 70.71000000000001
 },
 {
  "id": "own-phs203-iron-vitamin-b12-and-haemoglobin-2-v2",
  "module": "PHS 203",
  "topic": "Iron, vitamin B12 and haemoglobin",
  "title": "Vitamin B12 and folate",
  "sub": "Written notes, 7 slides",
  "sort": 70.72
 },
 {
  "id": "own-phs203-iron-vitamin-b12-and-haemoglobin-3-v2",
  "module": "PHS 203",
  "topic": "Iron, vitamin B12 and haemoglobin",
  "title": "Haemoglobin synthesis",
  "sub": "Written notes, 7 slides",
  "sort": 70.73
 },
 {
  "id": "own-phs203-iron-vitamin-b12-and-haemoglobin-4-v2",
  "module": "PHS 203",
  "topic": "Iron, vitamin B12 and haemoglobin",
  "title": "Other nutritional factors in red cell formation",
  "sub": "Written notes, 7 slides",
  "sort": 70.74000000000001
 },
 {
  "id": "own-phs203-rbc-breakdown-bilirubin-and-jaundice-1-v2",
  "module": "PHS 203",
  "topic": "RBC breakdown, bilirubin and jaundice",
  "title": "Destruction of red cells",
  "sub": "Written notes, 7 slides",
  "sort": 80.71000000000001
 },
 {
  "id": "own-phs203-rbc-breakdown-bilirubin-and-jaundice-2-v2",
  "module": "PHS 203",
  "topic": "RBC breakdown, bilirubin and jaundice",
  "title": "Bilirubin formation and handling",
  "sub": "Written notes, 7 slides",
  "sort": 80.72
 },
 {
  "id": "own-phs203-rbc-breakdown-bilirubin-and-jaundice-3-v2",
  "module": "PHS 203",
  "topic": "RBC breakdown, bilirubin and jaundice",
  "title": "Classification of jaundice",
  "sub": "Written notes, 7 slides",
  "sort": 80.73
 },
 {
  "id": "own-phs203-rbc-breakdown-bilirubin-and-jaundice-4-v2",
  "module": "PHS 203",
  "topic": "RBC breakdown, bilirubin and jaundice",
  "title": "Neonatal and inherited jaundice",
  "sub": "Written notes, 7 slides",
  "sort": 80.74000000000001
 },
 {
  "id": "own-phs203-anaemia-and-sickle-cell-disease-1-v2",
  "module": "PHS 203",
  "topic": "Anaemia and sickle cell disease",
  "title": "Definition and classification of anaemia",
  "sub": "Written notes, 7 slides",
  "sort": 90.71000000000001
 },
 {
  "id": "own-phs203-anaemia-and-sickle-cell-disease-2-v2",
  "module": "PHS 203",
  "topic": "Anaemia and sickle cell disease",
  "title": "Effects of anaemia on the body",
  "sub": "Written notes, 7 slides",
  "sort": 90.72
 },
 {
  "id": "own-phs203-anaemia-and-sickle-cell-disease-3-v2",
  "module": "PHS 203",
  "topic": "Anaemia and sickle cell disease",
  "title": "Haemolytic anaemias",
  "sub": "Written notes, 7 slides",
  "sort": 90.73
 },
 {
  "id": "own-phs203-anaemia-and-sickle-cell-disease-4-v2",
  "module": "PHS 203",
  "topic": "Anaemia and sickle cell disease",
  "title": "Sickle cell disease and thalassaemia",
  "sub": "Written notes, 7 slides",
  "sort": 90.74000000000001
 },
 {
  "id": "own-phs203-polycythaemia-blood-indices-and-esr-1-v2",
  "module": "PHS 203",
  "topic": "Polycythaemia, blood indices and ESR",
  "title": "Polycythaemia",
  "sub": "Written notes, 7 slides",
  "sort": 100.71000000000001
 },
 {
  "id": "own-phs203-polycythaemia-blood-indices-and-esr-2-v2",
  "module": "PHS 203",
  "topic": "Polycythaemia, blood indices and ESR",
  "title": "Red cell indices and blood count",
  "sub": "Written notes, 7 slides",
  "sort": 100.72
 },
 {
  "id": "own-phs203-polycythaemia-blood-indices-and-esr-3-v2",
  "module": "PHS 203",
  "topic": "Polycythaemia, blood indices and ESR",
  "title": "Erythrocyte sedimentation rate",
  "sub": "Written notes, 7 slides",
  "sort": 100.73
 },
 {
  "id": "own-phs203-polycythaemia-blood-indices-and-esr-4-v2",
  "module": "PHS 203",
  "topic": "Polycythaemia, blood indices and ESR",
  "title": "Blood loss and its effects",
  "sub": "Written notes, 7 slides",
  "sort": 100.74000000000001
 },
 {
  "id": "own-phs203-white-blood-cells-1-v2",
  "module": "PHS 203",
  "topic": "White blood cells",
  "title": "Types and normal counts of leucocytes",
  "sub": "Written notes, 7 slides",
  "sort": 110.71000000000001
 },
 {
  "id": "own-phs203-white-blood-cells-2-v2",
  "module": "PHS 203",
  "topic": "White blood cells",
  "title": "Functions of the granulocytes",
  "sub": "Written notes, 7 slides",
  "sort": 110.72
 },
 {
  "id": "own-phs203-white-blood-cells-3-v2",
  "module": "PHS 203",
  "topic": "White blood cells",
  "title": "Monocytes, lymphocytes and plasma cells",
  "sub": "Written notes, 7 slides",
  "sort": 110.73
 },
 {
  "id": "own-phs203-white-blood-cells-4-v2",
  "module": "PHS 203",
  "topic": "White blood cells",
  "title": "Leucocytosis and leucopenia",
  "sub": "Written notes, 7 slides",
  "sort": 110.74000000000001
 },
 {
  "id": "own-phs203-phagocytosis-and-the-monocyte-macrophage-1-v2",
  "module": "PHS 203",
  "topic": "Phagocytosis and the monocyte-macrophage system",
  "title": "Margination, diapedesis and chemotaxis",
  "sub": "Written notes, 7 slides",
  "sort": 120.71000000000001
 },
 {
  "id": "own-phs203-phagocytosis-and-the-monocyte-macrophage-2-v2",
  "module": "PHS 203",
  "topic": "Phagocytosis and the monocyte-macrophage system",
  "title": "Phagocytosis and microbial killing",
  "sub": "Written notes, 7 slides",
  "sort": 120.72
 },
 {
  "id": "own-phs203-phagocytosis-and-the-monocyte-macrophage-3-v2",
  "module": "PHS 203",
  "topic": "Phagocytosis and the monocyte-macrophage system",
  "title": "The monocyte-macrophage system",
  "sub": "Written notes, 7 slides",
  "sort": 120.73
 },
 {
  "id": "own-phs203-phagocytosis-and-the-monocyte-macrophage-4-v2",
  "module": "PHS 203",
  "topic": "Phagocytosis and the monocyte-macrophage system",
  "title": "Disorders of phagocyte function",
  "sub": "Written notes, 7 slides",
  "sort": 120.74000000000001
 },
 {
  "id": "own-phs203-inflammation-and-the-triple-response-1-v2",
  "module": "PHS 203",
  "topic": "Inflammation and the triple response",
  "title": "Acute inflammation and its cardinal signs",
  "sub": "Written notes, 7 slides",
  "sort": 130.70999999999998
 },
 {
  "id": "own-phs203-inflammation-and-the-triple-response-2-v2",
  "module": "PHS 203",
  "topic": "Inflammation and the triple response",
  "title": "Chemical mediators of inflammation",
  "sub": "Written notes, 7 slides",
  "sort": 130.72
 },
 {
  "id": "own-phs203-inflammation-and-the-triple-response-3-v2",
  "module": "PHS 203",
  "topic": "Inflammation and the triple response",
  "title": "The triple response of Lewis",
  "sub": "Written notes, 7 slides",
  "sort": 130.73
 },
 {
  "id": "own-phs203-inflammation-and-the-triple-response-4-v2",
  "module": "PHS 203",
  "topic": "Inflammation and the triple response",
  "title": "Systemic effects and outcome of inflammation",
  "sub": "Written notes, 7 slides",
  "sort": 130.73999999999998
 },
 {
  "id": "own-phs203-immunity-innate-and-adaptive-1-v2",
  "module": "PHS 203",
  "topic": "Immunity: innate and adaptive",
  "title": "Innate immunity",
  "sub": "Written notes, 7 slides",
  "sort": 140.70999999999998
 },
 {
  "id": "own-phs203-immunity-innate-and-adaptive-2-v2",
  "module": "PHS 203",
  "topic": "Immunity: innate and adaptive",
  "title": "The complement system",
  "sub": "Written notes, 7 slides",
  "sort": 140.72
 },
 {
  "id": "own-phs203-immunity-innate-and-adaptive-3-v2",
  "module": "PHS 203",
  "topic": "Immunity: innate and adaptive",
  "title": "Antigens, antibodies and immunoglobulins",
  "sub": "Written notes, 7 slides",
  "sort": 140.73
 },
 {
  "id": "own-phs203-immunity-innate-and-adaptive-4-v2",
  "module": "PHS 203",
  "topic": "Immunity: innate and adaptive",
  "title": "Primary and secondary responses and acquired immunity",
  "sub": "Written notes, 7 slides",
  "sort": 140.73999999999998
 },
 {
  "id": "own-phs203-lymphocytes-cellular-and-humoral-immunit-1-v2",
  "module": "PHS 203",
  "topic": "Lymphocytes: cellular and humoral immunity",
  "title": "T and B lymphocyte development",
  "sub": "Written notes, 7 slides",
  "sort": 150.70999999999998
 },
 {
  "id": "own-phs203-lymphocytes-cellular-and-humoral-immunit-2-v2",
  "module": "PHS 203",
  "topic": "Lymphocytes: cellular and humoral immunity",
  "title": "Cell-mediated immunity",
  "sub": "Written notes, 7 slides",
  "sort": 150.72
 },
 {
  "id": "own-phs203-lymphocytes-cellular-and-humoral-immunit-3-v2",
  "module": "PHS 203",
  "topic": "Lymphocytes: cellular and humoral immunity",
  "title": "Humoral immunity",
  "sub": "Written notes, 7 slides",
  "sort": 150.73
 },
 {
  "id": "own-phs203-lymphocytes-cellular-and-humoral-immunit-4-v2",
  "module": "PHS 203",
  "topic": "Lymphocytes: cellular and humoral immunity",
  "title": "Immunological tolerance and the major histocompatibility complex",
  "sub": "Written notes, 7 slides",
  "sort": 150.73999999999998
 },
 {
  "id": "own-phs203-hypersensitivity-and-immunodeficiency-1-v2",
  "module": "PHS 203",
  "topic": "Hypersensitivity and immunodeficiency",
  "title": "Type I hypersensitivity and allergy",
  "sub": "Written notes, 7 slides",
  "sort": 160.70999999999998
 },
 {
  "id": "own-phs203-hypersensitivity-and-immunodeficiency-2-v2",
  "module": "PHS 203",
  "topic": "Hypersensitivity and immunodeficiency",
  "title": "Types II, III and IV hypersensitivity",
  "sub": "Written notes, 7 slides",
  "sort": 160.72
 },
 {
  "id": "own-phs203-hypersensitivity-and-immunodeficiency-3-v2",
  "module": "PHS 203",
  "topic": "Hypersensitivity and immunodeficiency",
  "title": "Autoimmune disease",
  "sub": "Written notes, 7 slides",
  "sort": 160.73
 },
 {
  "id": "own-phs203-hypersensitivity-and-immunodeficiency-4-v2",
  "module": "PHS 203",
  "topic": "Hypersensitivity and immunodeficiency",
  "title": "Immunodeficiency",
  "sub": "Written notes, 7 slides",
  "sort": 160.73999999999998
 },
 {
  "id": "own-phs203-platelets-and-primary-haemostasis-1-v2",
  "module": "PHS 203",
  "topic": "Platelets and primary haemostasis",
  "title": "Platelet formation and structure",
  "sub": "Written notes, 7 slides",
  "sort": 170.70999999999998
 },
 {
  "id": "own-phs203-platelets-and-primary-haemostasis-2-v2",
  "module": "PHS 203",
  "topic": "Platelets and primary haemostasis",
  "title": "Primary haemostasis",
  "sub": "Written notes, 7 slides",
  "sort": 170.72
 },
 {
  "id": "own-phs203-platelets-and-primary-haemostasis-3-v2",
  "module": "PHS 203",
  "topic": "Platelets and primary haemostasis",
  "title": "Platelet disorders",
  "sub": "Written notes, 7 slides",
  "sort": 170.73
 },
 {
  "id": "own-phs203-platelets-and-primary-haemostasis-4-v2",
  "module": "PHS 203",
  "topic": "Platelets and primary haemostasis",
  "title": "Vascular response and bleeding tests",
  "sub": "Written notes, 7 slides",
  "sort": 170.73999999999998
 },
 {
  "id": "own-phs203-blood-coagulation-1-v2",
  "module": "PHS 203",
  "topic": "Blood coagulation",
  "title": "Clotting factors",
  "sub": "Written notes, 7 slides",
  "sort": 180.70999999999998
 },
 {
  "id": "own-phs203-blood-coagulation-2-v2",
  "module": "PHS 203",
  "topic": "Blood coagulation",
  "title": "Extrinsic, intrinsic and common pathways",
  "sub": "Written notes, 7 slides",
  "sort": 180.72
 },
 {
  "id": "own-phs203-blood-coagulation-3-v2",
  "module": "PHS 203",
  "topic": "Blood coagulation",
  "title": "Clot formation and regulation",
  "sub": "Written notes, 7 slides",
  "sort": 180.73
 },
 {
  "id": "own-phs203-blood-coagulation-4-v2",
  "module": "PHS 203",
  "topic": "Blood coagulation",
  "title": "Anticoagulant drugs",
  "sub": "Written notes, 7 slides",
  "sort": 180.73999999999998
 },
 {
  "id": "own-phs203-fibrinolysis-thrombosis-and-bleeding-dis-1-v2",
  "module": "PHS 203",
  "topic": "Fibrinolysis, thrombosis and bleeding disorders",
  "title": "Fibrinolysis",
  "sub": "Written notes, 7 slides",
  "sort": 190.70999999999998
 },
 {
  "id": "own-phs203-fibrinolysis-thrombosis-and-bleeding-dis-2-v2",
  "module": "PHS 203",
  "topic": "Fibrinolysis, thrombosis and bleeding disorders",
  "title": "Thrombosis and embolism",
  "sub": "Written notes, 7 slides",
  "sort": 190.72
 },
 {
  "id": "own-phs203-fibrinolysis-thrombosis-and-bleeding-dis-3-v2",
  "module": "PHS 203",
  "topic": "Fibrinolysis, thrombosis and bleeding disorders",
  "title": "Inherited bleeding disorders",
  "sub": "Written notes, 7 slides",
  "sort": 190.73
 },
 {
  "id": "own-phs203-fibrinolysis-thrombosis-and-bleeding-dis-4-v2",
  "module": "PHS 203",
  "topic": "Fibrinolysis, thrombosis and bleeding disorders",
  "title": "Acquired bleeding disorders",
  "sub": "Written notes, 7 slides",
  "sort": 190.73999999999998
 },
 {
  "id": "own-phs203-abo-and-rhesus-blood-groups-1-v2",
  "module": "PHS 203",
  "topic": "ABO and Rhesus blood groups",
  "title": "The ABO system",
  "sub": "Written notes, 7 slides",
  "sort": 200.70999999999998
 },
 {
  "id": "own-phs203-abo-and-rhesus-blood-groups-2-v2",
  "module": "PHS 203",
  "topic": "ABO and Rhesus blood groups",
  "title": "ABO inheritance and typing",
  "sub": "Written notes, 7 slides",
  "sort": 200.72
 },
 {
  "id": "own-phs203-abo-and-rhesus-blood-groups-3-v2",
  "module": "PHS 203",
  "topic": "ABO and Rhesus blood groups",
  "title": "The Rhesus system",
  "sub": "Written notes, 7 slides",
  "sort": 200.73
 },
 {
  "id": "own-phs203-abo-and-rhesus-blood-groups-4-v2",
  "module": "PHS 203",
  "topic": "ABO and Rhesus blood groups",
  "title": "Haemolytic disease of the newborn",
  "sub": "Written notes, 7 slides",
  "sort": 200.73999999999998
 },
 {
  "id": "own-phs203-blood-transfusion-and-its-complications-1-v2",
  "module": "PHS 203",
  "topic": "Blood transfusion and its complications",
  "title": "Blood products and indications",
  "sub": "Written notes, 7 slides",
  "sort": 210.70999999999998
 },
 {
  "id": "own-phs203-blood-transfusion-and-its-complications-2-v2",
  "module": "PHS 203",
  "topic": "Blood transfusion and its complications",
  "title": "Transfusion reactions",
  "sub": "Written notes, 7 slides",
  "sort": 210.72
 },
 {
  "id": "own-phs203-blood-transfusion-and-its-complications-3-v2",
  "module": "PHS 203",
  "topic": "Blood transfusion and its complications",
  "title": "Metabolic and infective complications",
  "sub": "Written notes, 7 slides",
  "sort": 210.73
 },
 {
  "id": "own-phs203-blood-transfusion-and-its-complications-4-v2",
  "module": "PHS 203",
  "topic": "Blood transfusion and its complications",
  "title": "Safe transfusion practice",
  "sub": "Written notes, 7 slides",
  "sort": 210.73999999999998
 },
 {
  "id": "own-phs203-spleen-reticuloendothelial-system-and-ly-1-v2",
  "module": "PHS 203",
  "topic": "Spleen, reticuloendothelial system and lymphatics",
  "title": "The spleen",
  "sub": "Written notes, 7 slides",
  "sort": 220.70999999999998
 },
 {
  "id": "own-phs203-spleen-reticuloendothelial-system-and-ly-2-v2",
  "module": "PHS 203",
  "topic": "Spleen, reticuloendothelial system and lymphatics",
  "title": "Lymph and lymphatic vessels",
  "sub": "Written notes, 7 slides",
  "sort": 220.72
 },
 {
  "id": "own-phs203-spleen-reticuloendothelial-system-and-ly-3-v2",
  "module": "PHS 203",
  "topic": "Spleen, reticuloendothelial system and lymphatics",
  "title": "Lymph nodes and the reticuloendothelial system",
  "sub": "Written notes, 7 slides",
  "sort": 220.73
 },
 {
  "id": "own-phs203-spleen-reticuloendothelial-system-and-ly-4-v2",
  "module": "PHS 203",
  "topic": "Spleen, reticuloendothelial system and lymphatics",
  "title": "Leukaemia and lymphoma",
  "sub": "Written notes, 7 slides",
  "sort": 220.73999999999998
 },
{
 "id": "own-phs205-the-heart-structure-and-two-pumps-1-v2",
 "module": "PHS 205",
 "topic": "The heart: structure and two pumps",
 "title": "Chambers and valves",
 "sub": "Written notes, 7 slides",
 "sort": 10.709999999999999
},
{
 "id": "own-phs205-the-heart-structure-and-two-pumps-2-v2",
 "module": "PHS 205",
 "topic": "The heart: structure and two pumps",
 "title": "Circulation: pulmonary and systemic",
 "sub": "Written notes, 7 slides",
 "sort": 10.719999999999999
},
{
 "id": "own-phs205-the-heart-structure-and-two-pumps-3-v2",
 "module": "PHS 205",
 "topic": "The heart: structure and two pumps",
 "title": "Structure of cardiac muscle",
 "sub": "Written notes, 7 slides",
 "sort": 10.729999999999999
},
{
 "id": "own-phs205-the-heart-structure-and-two-pumps-4-v2",
 "module": "PHS 205",
 "topic": "The heart: structure and two pumps",
 "title": "Pericardium and heart wall",
 "sub": "Written notes, 7 slides",
 "sort": 10.739999999999998
},
{
 "id": "own-phs205-cardiac-muscle-contraction-and-energetic-1-v2",
 "module": "PHS 205",
 "topic": "Cardiac muscle contraction and energetics",
 "title": "Excitation-contraction coupling",
 "sub": "Written notes, 7 slides",
 "sort": 20.71
},
{
 "id": "own-phs205-cardiac-muscle-contraction-and-energetic-2-v2",
 "module": "PHS 205",
 "topic": "Cardiac muscle contraction and energetics",
 "title": "Length-tension relationship and the Starling law",
 "sub": "Written notes, 7 slides",
 "sort": 20.72
},
{
 "id": "own-phs205-cardiac-muscle-contraction-and-energetic-3-v2",
 "module": "PHS 205",
 "topic": "Cardiac muscle contraction and energetics",
 "title": "Contractility and inotropic agents",
 "sub": "Written notes, 7 slides",
 "sort": 20.73
},
{
 "id": "own-phs205-cardiac-muscle-contraction-and-energetic-4-v2",
 "module": "PHS 205",
 "topic": "Cardiac muscle contraction and energetics",
 "title": "Cardiac metabolism and oxygen use",
 "sub": "Written notes, 7 slides",
 "sort": 20.74
},
{
 "id": "own-phs205-electrical-properties-of-the-heart-1-v2",
 "module": "PHS 205",
 "topic": "Electrical properties of the heart",
 "title": "The ventricular action potential",
 "sub": "Written notes, 7 slides",
 "sort": 30.71
},
{
 "id": "own-phs205-electrical-properties-of-the-heart-2-v2",
 "module": "PHS 205",
 "topic": "Electrical properties of the heart",
 "title": "Pacemaker potential and automaticity",
 "sub": "Written notes, 7 slides",
 "sort": 30.72
},
{
 "id": "own-phs205-electrical-properties-of-the-heart-3-v2",
 "module": "PHS 205",
 "topic": "Electrical properties of the heart",
 "title": "Refractory periods and excitability",
 "sub": "Written notes, 7 slides",
 "sort": 30.73
},
{
 "id": "own-phs205-electrical-properties-of-the-heart-4-v2",
 "module": "PHS 205",
 "topic": "Electrical properties of the heart",
 "title": "Ion effects and autonomic control",
 "sub": "Written notes, 7 slides",
 "sort": 30.74
},
{
 "id": "own-phs205-conduction-system-and-nervous-control-of-1-v2",
 "module": "PHS 205",
 "topic": "Conduction system and nervous control of the heart",
 "title": "The conduction pathway",
 "sub": "Written notes, 7 slides",
 "sort": 40.71
},
{
 "id": "own-phs205-conduction-system-and-nervous-control-of-2-v2",
 "module": "PHS 205",
 "topic": "Conduction system and nervous control of the heart",
 "title": "Autonomic innervation of the heart",
 "sub": "Written notes, 7 slides",
 "sort": 40.720000000000006
},
{
 "id": "own-phs205-conduction-system-and-nervous-control-of-3-v2",
 "module": "PHS 205",
 "topic": "Conduction system and nervous control of the heart",
 "title": "Heart rate reflexes",
 "sub": "Written notes, 7 slides",
 "sort": 40.730000000000004
},
{
 "id": "own-phs205-conduction-system-and-nervous-control-of-4-v2",
 "module": "PHS 205",
 "topic": "Conduction system and nervous control of the heart",
 "title": "Heart block and conduction disturbances",
 "sub": "Written notes, 7 slides",
 "sort": 40.74
},
{
 "id": "own-phs205-the-electrocardiogram-ecg-1-v2",
 "module": "PHS 205",
 "topic": "The electrocardiogram (ECG)",
 "title": "Waves and intervals",
 "sub": "Written notes, 7 slides",
 "sort": 50.71
},
{
 "id": "own-phs205-the-electrocardiogram-ecg-2-v2",
 "module": "PHS 205",
 "topic": "The electrocardiogram (ECG)",
 "title": "ECG leads and vectors",
 "sub": "Written notes, 7 slides",
 "sort": 50.720000000000006
},
{
 "id": "own-phs205-the-electrocardiogram-ecg-3-v2",
 "module": "PHS 205",
 "topic": "The electrocardiogram (ECG)",
 "title": "Heart rate, rhythm and axis",
 "sub": "Written notes, 7 slides",
 "sort": 50.730000000000004
},
{
 "id": "own-phs205-the-electrocardiogram-ecg-4-v2",
 "module": "PHS 205",
 "topic": "The electrocardiogram (ECG)",
 "title": "Clinical ECG changes",
 "sub": "Written notes, 7 slides",
 "sort": 50.74
},
{
 "id": "own-phs205-cardiac-arrhythmias-1-v2",
 "module": "PHS 205",
 "topic": "Cardiac arrhythmias",
 "title": "Mechanisms and classification",
 "sub": "Written notes, 7 slides",
 "sort": 60.71
},
{
 "id": "own-phs205-cardiac-arrhythmias-2-v2",
 "module": "PHS 205",
 "topic": "Cardiac arrhythmias",
 "title": "Atrial arrhythmias",
 "sub": "Written notes, 7 slides",
 "sort": 60.720000000000006
},
{
 "id": "own-phs205-cardiac-arrhythmias-3-v2",
 "module": "PHS 205",
 "topic": "Cardiac arrhythmias",
 "title": "Ventricular arrhythmias and cardiac arrest",
 "sub": "Written notes, 7 slides",
 "sort": 60.730000000000004
},
{
 "id": "own-phs205-cardiac-arrhythmias-4-v2",
 "module": "PHS 205",
 "topic": "Cardiac arrhythmias",
 "title": "Antiarrhythmic drugs",
 "sub": "Written notes, 7 slides",
 "sort": 60.74
},
{
 "id": "own-phs205-the-cardiac-cycle-and-heart-sounds-1-v2",
 "module": "PHS 205",
 "topic": "The cardiac cycle and heart sounds",
 "title": "Phases of the cardiac cycle",
 "sub": "Written notes, 7 slides",
 "sort": 70.71000000000001
},
{
 "id": "own-phs205-the-cardiac-cycle-and-heart-sounds-2-v2",
 "module": "PHS 205",
 "topic": "The cardiac cycle and heart sounds",
 "title": "Pressure and volume changes",
 "sub": "Written notes, 7 slides",
 "sort": 70.72
},
{
 "id": "own-phs205-the-cardiac-cycle-and-heart-sounds-3-v2",
 "module": "PHS 205",
 "topic": "The cardiac cycle and heart sounds",
 "title": "Heart sounds",
 "sub": "Written notes, 7 slides",
 "sort": 70.73
},
{
 "id": "own-phs205-the-cardiac-cycle-and-heart-sounds-4-v2",
 "module": "PHS 205",
 "topic": "The cardiac cycle and heart sounds",
 "title": "Murmurs and valve disease",
 "sub": "Written notes, 7 slides",
 "sort": 70.74000000000001
},
{
 "id": "own-phs205-cardiac-output-1-v2",
 "module": "PHS 205",
 "topic": "Cardiac output",
 "title": "Cardiac output and its determinants",
 "sub": "Written notes, 7 slides",
 "sort": 80.71000000000001
},
{
 "id": "own-phs205-cardiac-output-2-v2",
 "module": "PHS 205",
 "topic": "Cardiac output",
 "title": "Measurement of cardiac output",
 "sub": "Written notes, 7 slides",
 "sort": 80.72
},
{
 "id": "own-phs205-cardiac-output-3-v2",
 "module": "PHS 205",
 "topic": "Cardiac output",
 "title": "Regulation of cardiac output",
 "sub": "Written notes, 7 slides",
 "sort": 80.73
},
{
 "id": "own-phs205-cardiac-output-4-v2",
 "module": "PHS 205",
 "topic": "Cardiac output",
 "title": "Low output and heart failure physiology",
 "sub": "Written notes, 7 slides",
 "sort": 80.74000000000001
},
{
 "id": "own-phs205-blood-vessels-smooth-muscle-and-endothel-1-v2",
 "module": "PHS 205",
 "topic": "Blood vessels, smooth muscle and endothelium",
 "title": "Structure of blood vessels",
 "sub": "Written notes, 7 slides",
 "sort": 100.71000000000001
},
{
 "id": "own-phs205-blood-vessels-smooth-muscle-and-endothel-2-v2",
 "module": "PHS 205",
 "topic": "Blood vessels, smooth muscle and endothelium",
 "title": "Vascular smooth muscle",
 "sub": "Written notes, 7 slides",
 "sort": 100.72
},
{
 "id": "own-phs205-blood-vessels-smooth-muscle-and-endothel-3-v2",
 "module": "PHS 205",
 "topic": "Blood vessels, smooth muscle and endothelium",
 "title": "Endothelial function",
 "sub": "Written notes, 7 slides",
 "sort": 100.73
},
{
 "id": "own-phs205-blood-vessels-smooth-muscle-and-endothel-4-v2",
 "module": "PHS 205",
 "topic": "Blood vessels, smooth muscle and endothelium",
 "title": "Atherosclerosis",
 "sub": "Written notes, 7 slides",
 "sort": 100.74000000000001
},
{
 "id": "own-phs205-haemodynamics-flow-pressure-and-resistan-1-v2",
 "module": "PHS 205",
 "topic": "Haemodynamics: flow, pressure and resistance",
 "title": "Flow, pressure and resistance",
 "sub": "Written notes, 7 slides",
 "sort": 110.71000000000001
},
{
 "id": "own-phs205-haemodynamics-flow-pressure-and-resistan-2-v2",
 "module": "PHS 205",
 "topic": "Haemodynamics: flow, pressure and resistance",
 "title": "Laminar and turbulent flow",
 "sub": "Written notes, 7 slides",
 "sort": 110.72
},
{
 "id": "own-phs205-haemodynamics-flow-pressure-and-resistan-3-v2",
 "module": "PHS 205",
 "topic": "Haemodynamics: flow, pressure and resistance",
 "title": "Viscosity and haematocrit",
 "sub": "Written notes, 7 slides",
 "sort": 110.73
},
{
 "id": "own-phs205-haemodynamics-flow-pressure-and-resistan-4-v2",
 "module": "PHS 205",
 "topic": "Haemodynamics: flow, pressure and resistance",
 "title": "Compliance and the arterial pulse",
 "sub": "Written notes, 7 slides",
 "sort": 110.74000000000001
},
{
 "id": "own-phs205-arterial-blood-pressure-and-its-control-1-v2",
 "module": "PHS 205",
 "topic": "Arterial blood pressure and its control",
 "title": "Measurement and normal values",
 "sub": "Written notes, 7 slides",
 "sort": 120.71000000000001
},
{
 "id": "own-phs205-arterial-blood-pressure-and-its-control-2-v2",
 "module": "PHS 205",
 "topic": "Arterial blood pressure and its control",
 "title": "Short-term nervous regulation",
 "sub": "Written notes, 7 slides",
 "sort": 120.72
},
{
 "id": "own-phs205-arterial-blood-pressure-and-its-control-3-v2",
 "module": "PHS 205",
 "topic": "Arterial blood pressure and its control",
 "title": "Hormonal and long-term regulation",
 "sub": "Written notes, 7 slides",
 "sort": 120.73
},
{
 "id": "own-phs205-arterial-blood-pressure-and-its-control-4-v2",
 "module": "PHS 205",
 "topic": "Arterial blood pressure and its control",
 "title": "Hypertension",
 "sub": "Written notes, 7 slides",
 "sort": 120.74000000000001
},
{
 "id": "own-phs205-the-venous-system-and-venous-return-1-v2",
 "module": "PHS 205",
 "topic": "The venous system and venous return",
 "title": "Venous pressure and reservoir function",
 "sub": "Written notes, 7 slides",
 "sort": 130.70999999999998
},
{
 "id": "own-phs205-the-venous-system-and-venous-return-2-v2",
 "module": "PHS 205",
 "topic": "The venous system and venous return",
 "title": "Venous return mechanisms",
 "sub": "Written notes, 7 slides",
 "sort": 130.72
},
{
 "id": "own-phs205-the-venous-system-and-venous-return-3-v2",
 "module": "PHS 205",
 "topic": "The venous system and venous return",
 "title": "Venous disorders",
 "sub": "Written notes, 7 slides",
 "sort": 130.73
},
{
 "id": "own-phs205-the-venous-system-and-venous-return-4-v2",
 "module": "PHS 205",
 "topic": "The venous system and venous return",
 "title": "Measuring venous pressure",
 "sub": "Written notes, 7 slides",
 "sort": 130.73999999999998
},
{
 "id": "own-phs205-capillary-exchange-and-organ-blood-flow-1-v2",
 "module": "PHS 205",
 "topic": "Capillary exchange and organ blood flow",
 "title": "Capillary structure and exchange",
 "sub": "Written notes, 7 slides",
 "sort": 140.70999999999998
},
{
 "id": "own-phs205-capillary-exchange-and-organ-blood-flow-2-v2",
 "module": "PHS 205",
 "topic": "Capillary exchange and organ blood flow",
 "title": "Starling forces and oedema",
 "sub": "Written notes, 7 slides",
 "sort": 140.72
},
{
 "id": "own-phs205-capillary-exchange-and-organ-blood-flow-3-v2",
 "module": "PHS 205",
 "topic": "Capillary exchange and organ blood flow",
 "title": "Local control of blood flow",
 "sub": "Written notes, 7 slides",
 "sort": 140.73
},
{
 "id": "own-phs205-capillary-exchange-and-organ-blood-flow-4-v2",
 "module": "PHS 205",
 "topic": "Capillary exchange and organ blood flow",
 "title": "Skin, skeletal muscle and splanchnic flow",
 "sub": "Written notes, 7 slides",
 "sort": 140.73999999999998
},
{
 "id": "own-phs205-coronary-and-cerebral-circulation-1-v2",
 "module": "PHS 205",
 "topic": "Coronary and cerebral circulation",
 "title": "Coronary circulation",
 "sub": "Written notes, 7 slides",
 "sort": 150.70999999999998
},
{
 "id": "own-phs205-coronary-and-cerebral-circulation-2-v2",
 "module": "PHS 205",
 "topic": "Coronary and cerebral circulation",
 "title": "Ischaemic heart disease",
 "sub": "Written notes, 7 slides",
 "sort": 150.72
},
{
 "id": "own-phs205-coronary-and-cerebral-circulation-3-v2",
 "module": "PHS 205",
 "topic": "Coronary and cerebral circulation",
 "title": "Cerebral circulation",
 "sub": "Written notes, 7 slides",
 "sort": 150.73
},
{
 "id": "own-phs205-coronary-and-cerebral-circulation-4-v2",
 "module": "PHS 205",
 "topic": "Coronary and cerebral circulation",
 "title": "Pulmonary circulation",
 "sub": "Written notes, 7 slides",
 "sort": 150.73999999999998
},
{
 "id": "own-phs205-cardiovascular-responses-to-exercise-and-1-v2",
 "module": "PHS 205",
 "topic": "Cardiovascular responses to exercise and posture",
 "title": "Dynamic exercise",
 "sub": "Written notes, 7 slides",
 "sort": 160.70999999999998
},
{
 "id": "own-phs205-cardiovascular-responses-to-exercise-and-2-v2",
 "module": "PHS 205",
 "topic": "Cardiovascular responses to exercise and posture",
 "title": "Isometric exercise and training",
 "sub": "Written notes, 7 slides",
 "sort": 160.72
},
{
 "id": "own-phs205-cardiovascular-responses-to-exercise-and-3-v2",
 "module": "PHS 205",
 "topic": "Cardiovascular responses to exercise and posture",
 "title": "Postural change and orthostasis",
 "sub": "Written notes, 7 slides",
 "sort": 160.73
},
{
 "id": "own-phs205-cardiovascular-responses-to-exercise-and-4-v2",
 "module": "PHS 205",
 "topic": "Cardiovascular responses to exercise and posture",
 "title": "Temperature, ageing and altitude",
 "sub": "Written notes, 7 slides",
 "sort": 160.73999999999998
},
{
 "id": "own-phs205-haemorrhage-circulatory-shock-and-heart--1-v2",
 "module": "PHS 205",
 "topic": "Haemorrhage, circulatory shock and heart failure",
 "title": "Circulatory shock",
 "sub": "Written notes, 7 slides",
 "sort": 170.70999999999998
},
{
 "id": "own-phs205-haemorrhage-circulatory-shock-and-heart--2-v2",
 "module": "PHS 205",
 "topic": "Haemorrhage, circulatory shock and heart failure",
 "title": "Haemorrhage and compensation",
 "sub": "Written notes, 7 slides",
 "sort": 170.72
},
{
 "id": "own-phs205-haemorrhage-circulatory-shock-and-heart--3-v2",
 "module": "PHS 205",
 "topic": "Haemorrhage, circulatory shock and heart failure",
 "title": "Treatment of shock",
 "sub": "Written notes, 7 slides",
 "sort": 170.73
},
{
 "id": "own-phs205-haemorrhage-circulatory-shock-and-heart--4-v2",
 "module": "PHS 205",
 "topic": "Haemorrhage, circulatory shock and heart failure",
 "title": "Heart failure management",
 "sub": "Written notes, 7 slides",
 "sort": 170.73999999999998
},
{
 "id": "own-phs203-clinical-level-body-fluids-plasma-and-re-1-v2",
 "module": "PHS 203",
 "topic": "Clinical Level: Body fluids, plasma and red cells",
 "title": "Fluid compartments and plasma cases",
 "sub": "Written notes, 12 slides",
 "sort": 55.71
},
{
 "id": "own-phs203-clinical-level-body-fluids-plasma-and-re-2-v2",
 "module": "PHS 203",
 "topic": "Clinical Level: Body fluids, plasma and red cells",
 "title": "Red cell cases",
 "sub": "Written notes, 10 slides",
 "sort": 55.720000000000006
},
{
 "id": "own-phs203-clinical-level-haemoglobin-iron-and-anae-1-v2",
 "module": "PHS 203",
 "topic": "Clinical Level: Haemoglobin, iron and anaemia",
 "title": "Anaemia cases",
 "sub": "Written notes, 12 slides",
 "sort": 105.71000000000001
},
{
 "id": "own-phs203-clinical-level-haemoglobin-iron-and-anae-2-v2",
 "module": "PHS 203",
 "topic": "Clinical Level: Haemoglobin, iron and anaemia",
 "title": "Haemoglobin and oxygen carriage cases",
 "sub": "Written notes, 10 slides",
 "sort": 105.72
},
{
 "id": "own-phs203-clinical-level-white-cells-and-immunity-1-v2",
 "module": "PHS 203",
 "topic": "Clinical Level: White cells and immunity",
 "title": "Infection and inflammation cases",
 "sub": "Written notes, 12 slides",
 "sort": 155.70999999999998
},
{
 "id": "own-phs203-clinical-level-white-cells-and-immunity-2-v2",
 "module": "PHS 203",
 "topic": "Clinical Level: White cells and immunity",
 "title": "Adaptive immunity cases",
 "sub": "Written notes, 10 slides",
 "sort": 155.72
},
{
 "id": "own-phs203-clinical-level-haemostasis-and-clotting-1-v2",
 "module": "PHS 203",
 "topic": "Clinical Level: Haemostasis and clotting",
 "title": "Bleeding cases",
 "sub": "Written notes, 12 slides",
 "sort": 195.70999999999998
},
{
 "id": "own-phs203-clinical-level-haemostasis-and-clotting-2-v2",
 "module": "PHS 203",
 "topic": "Clinical Level: Haemostasis and clotting",
 "title": "Thrombosis cases",
 "sub": "Written notes, 10 slides",
 "sort": 195.72
},
{
 "id": "own-phs203-clinical-level-blood-groups-transfusion--1-v2",
 "module": "PHS 203",
 "topic": "Clinical Level: Blood groups, transfusion and the spleen",
 "title": "Blood group and transfusion cases",
 "sub": "Written notes, 12 slides",
 "sort": 225.70999999999998
},
{
 "id": "own-phs203-clinical-level-blood-groups-transfusion--2-v2",
 "module": "PHS 203",
 "topic": "Clinical Level: Blood groups, transfusion and the spleen",
 "title": "Spleen and lymph cases",
 "sub": "Written notes, 10 slides",
 "sort": 225.72
}
,
{
 "id": "own-phs203-thalassaemia-and-other-haemoglobin-disor-1-v2",
 "module": "PHS 203",
 "topic": "Thalassaemia and other haemoglobin disorders",
 "title": "Thalassaemia",
 "sub": "Written notes, 6 slides",
 "sort": 95.71000000000001
},
{
 "id": "own-phs203-thalassaemia-and-other-haemoglobin-disor-2-v2",
 "module": "PHS 203",
 "topic": "Thalassaemia and other haemoglobin disorders",
 "title": "Other haemoglobin disorders",
 "sub": "Written notes, 6 slides",
 "sort": 95.72
},
{
 "id": "own-phs203-leukaemias-lymphomas-and-bone-marrow-fai-1-v2",
 "module": "PHS 203",
 "topic": "Leukaemias, lymphomas and bone marrow failure",
 "title": "Leukaemias",
 "sub": "Written notes, 6 slides",
 "sort": 115.71000000000001
},
{
 "id": "own-phs203-leukaemias-lymphomas-and-bone-marrow-fai-2-v2",
 "module": "PHS 203",
 "topic": "Leukaemias, lymphomas and bone marrow failure",
 "title": "Lymphomas and marrow failure",
 "sub": "Written notes, 6 slides",
 "sort": 115.72
},
{
 "id": "own-phs203-laboratory-tests-of-haemostasis-and-anti-1-v2",
 "module": "PHS 203",
 "topic": "Laboratory tests of haemostasis and anticoagulant drugs",
 "title": "Tests of haemostasis",
 "sub": "Written notes, 6 slides",
 "sort": 192.70999999999998
},
{
 "id": "own-phs203-laboratory-tests-of-haemostasis-and-anti-2-v2",
 "module": "PHS 203",
 "topic": "Laboratory tests of haemostasis and anticoagulant drugs",
 "title": "Anticoagulant and antithrombotic drugs",
 "sub": "Written notes, 6 slides",
 "sort": 192.72
},
{
 "id": "own-phs203-haemolytic-disease-of-the-newborn-and-rh-1-v2",
 "module": "PHS 203",
 "topic": "Haemolytic disease of the newborn and Rhesus prophylaxis",
 "title": "How Rhesus disease develops",
 "sub": "Written notes, 6 slides",
 "sort": 212.70999999999998
},
{
 "id": "own-phs203-haemolytic-disease-of-the-newborn-and-rh-2-v2",
 "module": "PHS 203",
 "topic": "Haemolytic disease of the newborn and Rhesus prophylaxis",
 "title": "Prevention and treatment",
 "sub": "Written notes, 6 slides",
 "sort": 212.72
},
{
 "id": "own-phs205-valvular-heart-disease-and-murmurs-1-v2",
 "module": "PHS 205",
 "topic": "Valvular heart disease and murmurs",
 "title": "Stenosis and regurgitation",
 "sub": "Written notes, 6 slides",
 "sort": 75.71000000000001
},
{
 "id": "own-phs205-valvular-heart-disease-and-murmurs-2-v2",
 "module": "PHS 205",
 "topic": "Valvular heart disease and murmurs",
 "title": "Murmurs and their timing",
 "sub": "Written notes, 6 slides",
 "sort": 75.72
},
{
 "id": "own-phs205-ventricular-function-the-frank-starling--1-v2",
 "module": "PHS 205",
 "topic": "Ventricular function: the Frank-Starling law and pressure-volume loops",
 "title": "Preload, afterload and contractility",
 "sub": "Written notes, 5 slides",
 "sort": 82.71000000000001
},
{
 "id": "own-phs205-ventricular-function-the-frank-starling--2-v2",
 "module": "PHS 205",
 "topic": "Ventricular function: the Frank-Starling law and pressure-volume loops",
 "title": "The pressure-volume loop",
 "sub": "Written notes, 5 slides",
 "sort": 82.72
},
{
 "id": "own-phs205-baroreceptors-and-short-term-control-of--1-v2",
 "module": "PHS 205",
 "topic": "Baroreceptors and short-term control of blood pressure",
 "title": "The baroreceptor reflex",
 "sub": "Written notes, 5 slides",
 "sort": 122.71000000000001
},
{
 "id": "own-phs205-baroreceptors-and-short-term-control-of--2-v2",
 "module": "PHS 205",
 "topic": "Baroreceptors and short-term control of blood pressure",
 "title": "Chemoreceptors and other rapid mechanisms",
 "sub": "Written notes, 5 slides",
 "sort": 122.72
},
{
 "id": "own-phs205-the-renin-angiotensin-aldosterone-system-1-v2",
 "module": "PHS 205",
 "topic": "The renin-angiotensin-aldosterone system and long-term pressure control",
 "title": "Renin, angiotensin and aldosterone",
 "sub": "Written notes, 5 slides",
 "sort": 124.71000000000001
},
{
 "id": "own-phs205-the-renin-angiotensin-aldosterone-system-2-v2",
 "module": "PHS 205",
 "topic": "The renin-angiotensin-aldosterone system and long-term pressure control",
 "title": "Pressure natriuresis and other long-term controls",
 "sub": "Written notes, 5 slides",
 "sort": 124.72
},
{
 "id": "own-phs205-measuring-blood-pressure-hypertension-an-1-v2",
 "module": "PHS 205",
 "topic": "Measuring blood pressure, hypertension and hypotension",
 "title": "Pulse pressure and measurement",
 "sub": "Written notes, 5 slides",
 "sort": 126.71000000000001
},
{
 "id": "own-phs205-measuring-blood-pressure-hypertension-an-2-v2",
 "module": "PHS 205",
 "topic": "Measuring blood pressure, hypertension and hypotension",
 "title": "Hypertension and hypotension",
 "sub": "Written notes, 5 slides",
 "sort": 126.72
},
{
 "id": "own-phs205-central-venous-pressure-and-the-jugular--1-v2",
 "module": "PHS 205",
 "topic": "Central venous pressure and the jugular venous pulse",
 "title": "Central venous pressure and venous return",
 "sub": "Written notes, 5 slides",
 "sort": 135.70999999999998
},
{
 "id": "own-phs205-central-venous-pressure-and-the-jugular--2-v2",
 "module": "PHS 205",
 "topic": "Central venous pressure and the jugular venous pulse",
 "title": "The jugular venous pulse",
 "sub": "Written notes, 5 slides",
 "sort": 135.72
},
{
 "id": "own-phs205-starling-forces-oedema-and-lymph-flow-1-v2",
 "module": "PHS 205",
 "topic": "Starling forces, oedema and lymph flow",
 "title": "The Starling forces",
 "sub": "Written notes, 5 slides",
 "sort": 142.70999999999998
},
{
 "id": "own-phs205-starling-forces-oedema-and-lymph-flow-2-v2",
 "module": "PHS 205",
 "topic": "Starling forces, oedema and lymph flow",
 "title": "Oedema and lymph",
 "sub": "Written notes, 5 slides",
 "sort": 142.72
},
{
 "id": "own-phs205-local-control-of-blood-flow-1-v2",
 "module": "PHS 205",
 "topic": "Local control of blood flow",
 "title": "Autoregulation and metabolic control",
 "sub": "Written notes, 5 slides",
 "sort": 144.70999999999998
},
{
 "id": "own-phs205-local-control-of-blood-flow-2-v2",
 "module": "PHS 205",
 "topic": "Local control of blood flow",
 "title": "Endothelial and humoral control",
 "sub": "Written notes, 5 slides",
 "sort": 144.72
},
{
 "id": "own-phs205-ischaemic-heart-disease-and-myocardial-i-1-v2",
 "module": "PHS 205",
 "topic": "Ischaemic heart disease and myocardial infarction",
 "title": "Coronary supply and demand",
 "sub": "Written notes, 5 slides",
 "sort": 152.70999999999998
},
{
 "id": "own-phs205-ischaemic-heart-disease-and-myocardial-i-2-v2",
 "module": "PHS 205",
 "topic": "Ischaemic heart disease and myocardial infarction",
 "title": "Infarction and its consequences",
 "sub": "Written notes, 5 slides",
 "sort": 152.72
},
{
 "id": "own-phs205-foetal-circulation-and-congenital-heart--1-v2",
 "module": "PHS 205",
 "topic": "Foetal circulation and congenital heart shunts",
 "title": "The foetal circulation",
 "sub": "Written notes, 5 slides",
 "sort": 165.70999999999998
},
{
 "id": "own-phs205-foetal-circulation-and-congenital-heart--2-v2",
 "module": "PHS 205",
 "topic": "Foetal circulation and congenital heart shunts",
 "title": "Changes at birth and congenital shunts",
 "sub": "Written notes, 6 slides",
 "sort": 165.72
},
 {
 "id": "own-phs203-thalassaemia-and-other-haemoglobin-disor-3-v2",
 "module": "PHS 203",
 "topic": "Thalassaemia and other haemoglobin disorders",
 "title": "Features and diagnosis of thalassaemia",
 "sub": "Written notes, 5 slides",
 "sort": 95.73
},
 {
 "id": "own-phs203-leukaemias-lymphomas-and-bone-marrow-fai-3-v2",
 "module": "PHS 203",
 "topic": "Leukaemias, lymphomas and bone marrow failure",
 "title": "Diagnosing and treating blood cancers",
 "sub": "Written notes, 5 slides",
 "sort": 115.73
},
 {
 "id": "own-phs203-laboratory-tests-of-haemostasis-and-anti-3-v2",
 "module": "PHS 203",
 "topic": "Laboratory tests of haemostasis and anticoagulant drugs",
 "title": "Interpreting coagulation results",
 "sub": "Written notes, 5 slides",
 "sort": 192.73
},
 {
 "id": "own-phs203-haemolytic-disease-of-the-newborn-and-rh-3-v2",
 "module": "PHS 203",
 "topic": "Haemolytic disease of the newborn and Rhesus prophylaxis",
 "title": "Neonatal jaundice and antenatal blood tests",
 "sub": "Written notes, 5 slides",
 "sort": 212.73
},
 {
 "id": "own-phs205-valvular-heart-disease-and-murmurs-3-v2",
 "module": "PHS 205",
 "topic": "Valvular heart disease and murmurs",
 "title": "Complications and treatment of valve disease",
 "sub": "Written notes, 5 slides",
 "sort": 75.73
},
 {
 "id": "own-phs205-ventricular-function-the-frank-starling--3-v2",
 "module": "PHS 205",
 "topic": "Ventricular function: the Frank-Starling law and pressure-volume loops",
 "title": "Heart failure and the Starling curve",
 "sub": "Written notes, 5 slides",
 "sort": 82.73
},
 {
 "id": "own-phs205-baroreceptors-and-short-term-control-of--3-v2",
 "module": "PHS 205",
 "topic": "Baroreceptors and short-term control of blood pressure",
 "title": "The baroreflex in posture and disease",
 "sub": "Written notes, 5 slides",
 "sort": 122.73
},
 {
 "id": "own-phs205-the-renin-angiotensin-aldosterone-system-3-v2",
 "module": "PHS 205",
 "topic": "The renin-angiotensin-aldosterone system and long-term pressure control",
 "title": "Drugs acting on the renin-angiotensin system",
 "sub": "Written notes, 5 slides",
 "sort": 124.73
},
 {
 "id": "own-phs205-measuring-blood-pressure-hypertension-an-3-v2",
 "module": "PHS 205",
 "topic": "Measuring blood pressure, hypertension and hypotension",
 "title": "Causes and consequences of hypertension",
 "sub": "Written notes, 5 slides",
 "sort": 126.73
},
 {
 "id": "own-phs205-central-venous-pressure-and-the-jugular--3-v2",
 "module": "PHS 205",
 "topic": "Central venous pressure and the jugular venous pulse",
 "title": "Raised venous pressure and its signs",
 "sub": "Written notes, 5 slides",
 "sort": 135.73
},
 {
 "id": "own-phs205-starling-forces-oedema-and-lymph-flow-3-v2",
 "module": "PHS 205",
 "topic": "Starling forces, oedema and lymph flow",
 "title": "Causes of oedema in practice",
 "sub": "Written notes, 5 slides",
 "sort": 142.73
},
 {
 "id": "own-phs205-local-control-of-blood-flow-3-v2",
 "module": "PHS 205",
 "topic": "Local control of blood flow",
 "title": "Local control in different organs",
 "sub": "Written notes, 5 slides",
 "sort": 144.73
},
 {
 "id": "own-phs205-ischaemic-heart-disease-and-myocardial-i-3-v2",
 "module": "PHS 205",
 "topic": "Ischaemic heart disease and myocardial infarction",
 "title": "Investigation and treatment of ischaemic heart disease",
 "sub": "Written notes, 5 slides",
 "sort": 152.73
},
 {
 "id": "own-phs205-foetal-circulation-and-congenital-heart--3-v2",
 "module": "PHS 205",
 "topic": "Foetal circulation and congenital heart shunts",
 "title": "Other congenital heart defects",
 "sub": "Written notes, 5 slides",
 "sort": 165.73
},
 {
 "id": "own-bch201-water-the-molecule-of-life-1-v2",
 "module": "BCH 201",
 "topic": "Water: the molecule of life",
 "title": "Structure and polarity of water",
 "sub": "Written notes, 6 slides",
 "sort": 1.71
},
 {
 "id": "own-bch201-water-the-molecule-of-life-2-v2",
 "module": "BCH 201",
 "topic": "Water: the molecule of life",
 "title": "Hydrogen bonding and the properties it gives water",
 "sub": "Written notes, 6 slides",
 "sort": 1.72
},
 {
 "id": "own-bch201-water-the-molecule-of-life-3-v2",
 "module": "BCH 201",
 "topic": "Water: the molecule of life",
 "title": "Water as a solvent and the hydrophobic effect",
 "sub": "Written notes, 6 slides",
 "sort": 1.73
},
 {
 "id": "own-bch201-water-the-molecule-of-life-4-v2",
 "module": "BCH 201",
 "topic": "Water: the molecule of life",
 "title": "Water in the body: compartments, osmosis and ionization",
 "sub": "Written notes, 6 slides",
 "sort": 1.74
},
 {
 "id": "own-bch201-acids-bases-and-ph-1-v2",
 "module": "BCH 201",
 "topic": "Acids, bases and pH",
 "title": "Acids, bases and the Bronsted-Lowry concept",
 "sub": "Written notes, 6 slides",
 "sort": 2.71
},
 {
 "id": "own-bch201-acids-bases-and-ph-2-v2",
 "module": "BCH 201",
 "topic": "Acids, bases and pH",
 "title": "The pH scale and calculations",
 "sub": "Written notes, 6 slides",
 "sort": 2.72
},
 {
 "id": "own-bch201-acids-bases-and-ph-3-v2",
 "module": "BCH 201",
 "topic": "Acids, bases and pH",
 "title": "Acidosis, alkalosis and sources of acid in the body",
 "sub": "Written notes, 6 slides",
 "sort": 2.73
},
 {
 "id": "own-bch201-acids-bases-and-ph-4-v2",
 "module": "BCH 201",
 "topic": "Acids, bases and pH",
 "title": "Strong acid dissociation, Ka and pKa introduced",
 "sub": "Written notes, 6 slides",
 "sort": 2.74
},
 {
 "id": "own-bch201-pka-and-the-henderson-hasselbalch-equati-1-v2",
 "module": "BCH 201",
 "topic": "pKa and the Henderson\u2013Hasselbalch equation",
 "title": "Deriving the Henderson-Hasselbalch equation",
 "sub": "Written notes, 6 slides",
 "sort": 3.71
},
 {
 "id": "own-bch201-pka-and-the-henderson-hasselbalch-equati-2-v2",
 "module": "BCH 201",
 "topic": "pKa and the Henderson\u2013Hasselbalch equation",
 "title": "Worked calculations with the equation",
 "sub": "Written notes, 6 slides",
 "sort": 3.72
},
 {
 "id": "own-bch201-pka-and-the-henderson-hasselbalch-equati-3-v2",
 "module": "BCH 201",
 "topic": "pKa and the Henderson\u2013Hasselbalch equation",
 "title": "Titration curves and the buffering region",
 "sub": "Written notes, 6 slides",
 "sort": 3.73
},
 {
 "id": "own-bch201-pka-and-the-henderson-hasselbalch-equati-4-v2",
 "module": "BCH 201",
 "topic": "pKa and the Henderson\u2013Hasselbalch equation",
 "title": "Clinical use: bicarbonate, drugs and pH",
 "sub": "Written notes, 6 slides",
 "sort": 3.74
},
 {
 "id": "own-bch201-buffers-and-body-buffer-systems-1-v2",
 "module": "BCH 201",
 "topic": "Buffers and body buffer systems",
 "title": "What a buffer is and how it works",
 "sub": "Written notes, 6 slides",
 "sort": 4.71
},
 {
 "id": "own-bch201-buffers-and-body-buffer-systems-2-v2",
 "module": "BCH 201",
 "topic": "Buffers and body buffer systems",
 "title": "The bicarbonate buffer system",
 "sub": "Written notes, 6 slides",
 "sort": 4.72
},
 {
 "id": "own-bch201-buffers-and-body-buffer-systems-3-v2",
 "module": "BCH 201",
 "topic": "Buffers and body buffer systems",
 "title": "Phosphate, protein and haemoglobin buffers",
 "sub": "Written notes, 6 slides",
 "sort": 4.73
},
 {
 "id": "own-bch201-buffers-and-body-buffer-systems-4-v2",
 "module": "BCH 201",
 "topic": "Buffers and body buffer systems",
 "title": "Acid-base disorders and clinical interpretation",
 "sub": "Written notes, 6 slides",
 "sort": 4.74
},
 {
 "id": "own-bch201-ampholytes-glycine-and-the-isoelectric-p-1-v2",
 "module": "BCH 201",
 "topic": "Ampholytes, glycine and the isoelectric point",
 "title": "Amino acids as ampholytes",
 "sub": "Written notes, 6 slides",
 "sort": 5.71
},
 {
 "id": "own-bch201-ampholytes-glycine-and-the-isoelectric-p-2-v2",
 "module": "BCH 201",
 "topic": "Ampholytes, glycine and the isoelectric point",
 "title": "Titration curve of glycine",
 "sub": "Written notes, 6 slides",
 "sort": 5.72
},
 {
 "id": "own-bch201-ampholytes-glycine-and-the-isoelectric-p-3-v2",
 "module": "BCH 201",
 "topic": "Ampholytes, glycine and the isoelectric point",
 "title": "The isoelectric point",
 "sub": "Written notes, 6 slides",
 "sort": 5.73
},
 {
 "id": "own-bch201-ampholytes-glycine-and-the-isoelectric-p-4-v2",
 "module": "BCH 201",
 "topic": "Ampholytes, glycine and the isoelectric point",
 "title": "Applications: electrophoresis and ion exchange",
 "sub": "Written notes, 6 slides",
 "sort": 5.74
},
 {
 "id": "own-bch201-the-cell-organelles-membranes-and-transp-1-v2",
 "module": "BCH 201",
 "topic": "The cell: organelles, membranes and transport",
 "title": "Cell structure: prokaryotes, eukaryotes and the nucleus",
 "sub": "Written notes, 6 slides",
 "sort": 6.71
},
 {
 "id": "own-bch201-the-cell-organelles-membranes-and-transp-2-v2",
 "module": "BCH 201",
 "topic": "The cell: organelles, membranes and transport",
 "title": "Organelles and their functions",
 "sub": "Written notes, 6 slides",
 "sort": 6.72
},
 {
 "id": "own-bch201-the-cell-organelles-membranes-and-transp-3-v2",
 "module": "BCH 201",
 "topic": "The cell: organelles, membranes and transport",
 "title": "The plasma membrane: lipids, proteins and fluidity",
 "sub": "Written notes, 6 slides",
 "sort": 6.73
},
 {
 "id": "own-bch201-the-cell-organelles-membranes-and-transp-4-v2",
 "module": "BCH 201",
 "topic": "The cell: organelles, membranes and transport",
 "title": "Membrane transport: diffusion, channels, carriers and pumps",
 "sub": "Written notes, 6 slides",
 "sort": 6.74
},
 {
 "id": "own-bch203-what-are-carbohydrates-1-v2",
 "module": "BCH 203",
 "topic": "What are carbohydrates?",
 "title": "Definition, roles and elements of carbohydrates",
 "sub": "Written notes, 8 slides",
 "sort": 1.71
},
 {
 "id": "own-bch203-what-are-carbohydrates-2-v2",
 "module": "BCH 203",
 "topic": "What are carbohydrates?",
 "title": "Functional groups and reducing properties",
 "sub": "Written notes, 8 slides",
 "sort": 1.72
},
 {
 "id": "own-bch203-what-are-carbohydrates-3-v2",
 "module": "BCH 203",
 "topic": "What are carbohydrates?",
 "title": "Stereochemistry: chirality, D and L, optical activity",
 "sub": "Written notes, 8 slides",
 "sort": 1.73
},
 {
 "id": "own-bch203-what-are-carbohydrates-4-v2",
 "module": "BCH 203",
 "topic": "What are carbohydrates?",
 "title": "Digestion, absorption and fate of dietary carbohydrate",
 "sub": "Written notes, 8 slides",
 "sort": 1.74
},
 {
 "id": "own-bch203-classification-and-monosaccharides-1-v2",
 "module": "BCH 203",
 "topic": "Classification and monosaccharides",
 "title": "Classification by carbonyl and by carbon number",
 "sub": "Written notes, 7 slides",
 "sort": 2.71
},
 {
 "id": "own-bch203-classification-and-monosaccharides-2-v2",
 "module": "BCH 203",
 "topic": "Classification and monosaccharides",
 "title": "Important hexoses: glucose, fructose, galactose, mannose",
 "sub": "Written notes, 9 slides",
 "sort": 2.72
},
 {
 "id": "own-bch203-classification-and-monosaccharides-3-v2",
 "module": "BCH 203",
 "topic": "Classification and monosaccharides",
 "title": "Sugar derivatives: alcohols, acids, esters and deoxy sugars",
 "sub": "Written notes, 8 slides",
 "sort": 2.73
},
 {
 "id": "own-bch203-classification-and-monosaccharides-4-v2",
 "module": "BCH 203",
 "topic": "Classification and monosaccharides",
 "title": "Glucose in clinical practice: blood sugar, glycation and tolerance",
 "sub": "Written notes, 8 slides",
 "sort": 2.74
},
 {
 "id": "own-bch203-ring-forms-anomers-and-reactions-1-v2",
 "module": "BCH 203",
 "topic": "Ring forms, anomers and reactions",
 "title": "Cyclic structures: hemiacetals and the Haworth projection",
 "sub": "Written notes, 7 slides",
 "sort": 3.71
},
 {
 "id": "own-bch203-ring-forms-anomers-and-reactions-2-v2",
 "module": "BCH 203",
 "topic": "Ring forms, anomers and reactions",
 "title": "Anomers and mutarotation",
 "sub": "Written notes, 6 slides",
 "sort": 3.72
},
 {
 "id": "own-bch203-ring-forms-anomers-and-reactions-3-v2",
 "module": "BCH 203",
 "topic": "Ring forms, anomers and reactions",
 "title": "Reactions: oxidation, reduction and isomerization",
 "sub": "Written notes, 8 slides",
 "sort": 3.73
},
 {
 "id": "own-bch203-ring-forms-anomers-and-reactions-4-v2",
 "module": "BCH 203",
 "topic": "Ring forms, anomers and reactions",
 "title": "Glycosides, glycation and clinical examples",
 "sub": "Written notes, 7 slides",
 "sort": 3.74
},
 {
 "id": "own-bch203-disaccharides-and-glycosidic-bonds-1-v2",
 "module": "BCH 203",
 "topic": "Disaccharides and glycosidic bonds",
 "title": "The glycosidic bond and its nomenclature",
 "sub": "Written notes, 7 slides",
 "sort": 4.71
},
 {
 "id": "own-bch203-disaccharides-and-glycosidic-bonds-2-v2",
 "module": "BCH 203",
 "topic": "Disaccharides and glycosidic bonds",
 "title": "Maltose, lactose, sucrose and trehalose",
 "sub": "Written notes, 9 slides",
 "sort": 4.72
},
 {
 "id": "own-bch203-disaccharides-and-glycosidic-bonds-3-v2",
 "module": "BCH 203",
 "topic": "Disaccharides and glycosidic bonds",
 "title": "Disorders of disaccharide digestion",
 "sub": "Written notes, 8 slides",
 "sort": 4.73
},
 {
 "id": "own-bch203-disaccharides-and-glycosidic-bonds-4-v2",
 "module": "BCH 203",
 "topic": "Disaccharides and glycosidic bonds",
 "title": "Sweetness, sugar substitutes and nutrition",
 "sub": "Written notes, 8 slides",
 "sort": 4.74
},
 {
 "id": "own-bch203-polysaccharides-starch-glycogen-cellulos-1-v2",
 "module": "BCH 203",
 "topic": "Polysaccharides: starch, glycogen, cellulose, chitin",
 "title": "Starch: amylose and amylopectin",
 "sub": "Written notes, 8 slides",
 "sort": 5.71
},
 {
 "id": "own-bch203-polysaccharides-starch-glycogen-cellulos-2-v2",
 "module": "BCH 203",
 "topic": "Polysaccharides: starch, glycogen, cellulose, chitin",
 "title": "Glycogen: structure, storage and glycogen storage diseases",
 "sub": "Written notes, 8 slides",
 "sort": 5.72
},
 {
 "id": "own-bch203-polysaccharides-starch-glycogen-cellulos-3-v2",
 "module": "BCH 203",
 "topic": "Polysaccharides: starch, glycogen, cellulose, chitin",
 "title": "Cellulose, chitin and dietary fibre",
 "sub": "Written notes, 7 slides",
 "sort": 5.73
},
 {
 "id": "own-bch203-polysaccharides-starch-glycogen-cellulos-4-v2",
 "module": "BCH 203",
 "topic": "Polysaccharides: starch, glycogen, cellulose, chitin",
 "title": "Comparison of storage and structural polysaccharides",
 "sub": "Written notes, 8 slides",
 "sort": 5.74
},
 {
 "id": "own-bch203-glycosaminoglycans-and-glycoproteins-1-v2",
 "module": "BCH 203",
 "topic": "Glycosaminoglycans and glycoproteins",
 "title": "Glycosaminoglycans: structure",
 "sub": "Written notes, 7 slides",
 "sort": 6.71
},
 {
 "id": "own-bch203-glycosaminoglycans-and-glycoproteins-2-v2",
 "module": "BCH 203",
 "topic": "Glycosaminoglycans and glycoproteins",
 "title": "Proteoglycans and the extracellular matrix",
 "sub": "Written notes, 7 slides",
 "sort": 6.72
},
 {
 "id": "own-bch203-glycosaminoglycans-and-glycoproteins-3-v2",
 "module": "BCH 203",
 "topic": "Glycosaminoglycans and glycoproteins",
 "title": "Mucopolysaccharidoses",
 "sub": "Written notes, 8 slides",
 "sort": 6.73
},
 {
 "id": "own-bch203-glycosaminoglycans-and-glycoproteins-4-v2",
 "module": "BCH 203",
 "topic": "Glycosaminoglycans and glycoproteins",
 "title": "Glycoproteins, glycolipids and blood groups",
 "sub": "Written notes, 9 slides",
 "sort": 6.74
},
 {
 "id": "own-bch203-blood-group-substances-and-amino-sugars-1-v2",
 "module": "BCH 203",
 "topic": "Blood group substances and amino sugars",
 "title": "ABO antigens and antibodies",
 "sub": "Written notes, 6 slides",
 "sort": 7.71
},
 {
 "id": "own-bch203-blood-group-substances-and-amino-sugars-2-v2",
 "module": "BCH 203",
 "topic": "Blood group substances and amino sugars",
 "title": "The H, A and B genes and the Bombay phenotype",
 "sub": "Written notes, 6 slides",
 "sort": 7.72
},
 {
 "id": "own-bch203-blood-group-substances-and-amino-sugars-3-v2",
 "module": "BCH 203",
 "topic": "Blood group substances and amino sugars",
 "title": "Transfusion compatibility and ABO testing",
 "sub": "Written notes, 6 slides",
 "sort": 7.73
},
 {
 "id": "own-bch203-blood-group-substances-and-amino-sugars-4-v2",
 "module": "BCH 203",
 "topic": "Blood group substances and amino sugars",
 "title": "Amino sugars and glycoconjugates",
 "sub": "Written notes, 6 slides",
 "sort": 7.74
},
 {
 "id": "own-bch203-clinical-level-diabetes-mellitus-and-hyp-1-v2",
 "module": "BCH 203",
 "topic": "Clinical level: Diabetes mellitus and hypoglycaemia",
 "title": "Hyperglycaemia and diabetes mellitus",
 "sub": "Written notes, 6 slides",
 "sort": 8.71
},
 {
 "id": "own-bch203-clinical-level-diabetes-mellitus-and-hyp-2-v2",
 "module": "BCH 203",
 "topic": "Clinical level: Diabetes mellitus and hypoglycaemia",
 "title": "Hypoglycaemia: causes and symptoms",
 "sub": "Written notes, 6 slides",
 "sort": 8.72
},
 {
 "id": "own-bch203-clinical-level-diabetes-mellitus-and-hyp-3-v2",
 "module": "BCH 203",
 "topic": "Clinical level: Diabetes mellitus and hypoglycaemia",
 "title": "Laboratory tests: fasting glucose, OGTT, HbA1c and urine",
 "sub": "Written notes, 6 slides",
 "sort": 8.73
},
 {
 "id": "own-bch203-clinical-level-diabetes-mellitus-and-hyp-4-v2",
 "module": "BCH 203",
 "topic": "Clinical level: Diabetes mellitus and hypoglycaemia",
 "title": "Management: insulin, oral drugs, diet and exercise",
 "sub": "Written notes, 6 slides",
 "sort": 8.74
},
 {
 "id": "own-bch203-clinical-level-inherited-disorders-of-ca-1-v2",
 "module": "BCH 203",
 "topic": "Clinical level: Inherited disorders of carbohydrate metabolism",
 "title": "Glycogen storage diseases",
 "sub": "Written notes, 6 slides",
 "sort": 9.71
},
 {
 "id": "own-bch203-clinical-level-inherited-disorders-of-ca-2-v2",
 "module": "BCH 203",
 "topic": "Clinical level: Inherited disorders of carbohydrate metabolism",
 "title": "Lactose intolerance",
 "sub": "Written notes, 6 slides",
 "sort": 9.72
},
 {
 "id": "own-bch203-clinical-level-inherited-disorders-of-ca-3-v2",
 "module": "BCH 203",
 "topic": "Clinical level: Inherited disorders of carbohydrate metabolism",
 "title": "Galactosaemia",
 "sub": "Written notes, 6 slides",
 "sort": 9.73
},
 {
 "id": "own-bch203-clinical-level-inherited-disorders-of-ca-4-v2",
 "module": "BCH 203",
 "topic": "Clinical level: Inherited disorders of carbohydrate metabolism",
 "title": "Mucopolysaccharidoses",
 "sub": "Written notes, 6 slides",
 "sort": 9.74
},
  {"id": "own-bch201-introduction-to-biochemistry-and-medicin-1-v2", "module": "BCH 201", "topic": "Introduction to biochemistry and medicine", "title": "What biochemistry is", "sub": "Written notes, 5 slides", "sort": 1.71},
  {"id": "own-bch201-introduction-to-biochemistry-and-medicin-2-v2", "module": "BCH 201", "topic": "Introduction to biochemistry and medicine", "title": "Branches and tools of biochemistry", "sub": "Written notes, 5 slides", "sort": 1.72},
  {"id": "own-bch201-introduction-to-biochemistry-and-medicin-3-v2", "module": "BCH 201", "topic": "Introduction to biochemistry and medicine", "title": "Biochemistry in medicine", "sub": "Written notes, 5 slides", "sort": 1.73},
  {"id": "own-bch201-elements-and-biomolecules-of-life-1-v2", "module": "BCH 201", "topic": "Elements and biomolecules of life", "title": "Elements of the body", "sub": "Written notes, 5 slides", "sort": 2.71},
  {"id": "own-bch201-elements-and-biomolecules-of-life-2-v2", "module": "BCH 201", "topic": "Elements and biomolecules of life", "title": "Why carbon and what the biomolecules are", "sub": "Written notes, 5 slides", "sort": 2.72},
  {"id": "own-bch201-elements-and-biomolecules-of-life-3-v2", "module": "BCH 201", "topic": "Elements and biomolecules of life", "title": "The four classes of biomolecules", "sub": "Written notes, 5 slides", "sort": 2.73},
  {"id": "own-bch201-chemical-bonds-and-weak-interactions-1-v2", "module": "BCH 201", "topic": "Chemical bonds and weak interactions", "title": "Strong bonds", "sub": "Written notes, 5 slides", "sort": 3.71},
  {"id": "own-bch201-chemical-bonds-and-weak-interactions-2-v2", "module": "BCH 201", "topic": "Chemical bonds and weak interactions", "title": "Weak non-covalent interactions", "sub": "Written notes, 5 slides", "sort": 3.72},
  {"id": "own-bch201-chemical-bonds-and-weak-interactions-3-v2", "module": "BCH 201", "topic": "Chemical bonds and weak interactions", "title": "Why weak bonds matter", "sub": "Written notes, 5 slides", "sort": 3.73},
  {"id": "own-bch201-water-as-a-solvent-and-the-hydrophobic-e-1-v2", "module": "BCH 201", "topic": "Water as a solvent and the hydrophobic effect", "title": "Water as the solvent of life", "sub": "Written notes, 5 slides", "sort": 5.71},
  {"id": "own-bch201-water-as-a-solvent-and-the-hydrophobic-e-2-v2", "module": "BCH 201", "topic": "Water as a solvent and the hydrophobic effect", "title": "Amphipathic molecules", "sub": "Written notes, 5 slides", "sort": 5.72},
  {"id": "own-bch201-water-as-a-solvent-and-the-hydrophobic-e-3-v2", "module": "BCH 201", "topic": "Water as a solvent and the hydrophobic effect", "title": "The hydrophobic effect", "sub": "Written notes, 5 slides", "sort": 5.73},
  {"id": "own-bch201-osmosis-tonicity-and-body-fluid-compartm-1-v2", "module": "BCH 201", "topic": "Osmosis, tonicity and body fluid compartments", "title": "Osmosis and osmotic pressure", "sub": "Written notes, 5 slides", "sort": 6.71},
  {"id": "own-bch201-osmosis-tonicity-and-body-fluid-compartm-2-v2", "module": "BCH 201", "topic": "Osmosis, tonicity and body fluid compartments", "title": "Tonicity and the cell", "sub": "Written notes, 5 slides", "sort": 6.72},
  {"id": "own-bch201-osmosis-tonicity-and-body-fluid-compartm-3-v2", "module": "BCH 201", "topic": "Osmosis, tonicity and body fluid compartments", "title": "Body fluid compartments", "sub": "Written notes, 5 slides", "sort": 6.73},
  {"id": "own-bch201-ionisation-of-water-and-the-ph-scale-1-v2", "module": "BCH 201", "topic": "Ionisation of water and the pH scale", "title": "Ionisation of water", "sub": "Written notes, 5 slides", "sort": 7.71},
  {"id": "own-bch201-ionisation-of-water-and-the-ph-scale-2-v2", "module": "BCH 201", "topic": "Ionisation of water and the pH scale", "title": "The pH scale", "sub": "Written notes, 5 slides", "sort": 7.72},
  {"id": "own-bch201-ionisation-of-water-and-the-ph-scale-3-v2", "module": "BCH 201", "topic": "Ionisation of water and the pH scale", "title": "pH of body fluids", "sub": "Written notes, 5 slides", "sort": 7.73},
  {"id": "own-bch201-titration-curves-of-weak-acids-1-v2", "module": "BCH 201", "topic": "Titration curves of weak acids", "title": "Titration of a weak acid", "sub": "Written notes, 5 slides", "sort": 10.71},
  {"id": "own-bch201-titration-curves-of-weak-acids-2-v2", "module": "BCH 201", "topic": "Titration curves of weak acids", "title": "Reading the curve", "sub": "Written notes, 5 slides", "sort": 10.72},
  {"id": "own-bch201-titration-curves-of-weak-acids-3-v2", "module": "BCH 201", "topic": "Titration curves of weak acids", "title": "Polyprotic acids", "sub": "Written notes, 5 slides", "sort": 10.73},
  {"id": "own-bch201-bicarbonate-buffer-and-carbon-dioxide-tr-1-v2", "module": "BCH 201", "topic": "Bicarbonate buffer and carbon dioxide transport", "title": "The bicarbonate buffer system", "sub": "Written notes, 5 slides", "sort": 12.71},
  {"id": "own-bch201-bicarbonate-buffer-and-carbon-dioxide-tr-2-v2", "module": "BCH 201", "topic": "Bicarbonate buffer and carbon dioxide transport", "title": "Carbonic anhydrase", "sub": "Written notes, 5 slides", "sort": 12.72},
  {"id": "own-bch201-bicarbonate-buffer-and-carbon-dioxide-tr-3-v2", "module": "BCH 201", "topic": "Bicarbonate buffer and carbon dioxide transport", "title": "How blood carries carbon dioxide", "sub": "Written notes, 5 slides", "sort": 12.73},
  {"id": "own-bch201-phosphate-protein-and-renal-buffering-1-v2", "module": "BCH 201", "topic": "Phosphate, protein and renal buffering", "title": "Phosphate and protein buffers", "sub": "Written notes, 5 slides", "sort": 13.71},
  {"id": "own-bch201-phosphate-protein-and-renal-buffering-2-v2", "module": "BCH 201", "topic": "Phosphate, protein and renal buffering", "title": "Haemoglobin as a buffer", "sub": "Written notes, 5 slides", "sort": 13.72},
  {"id": "own-bch201-phosphate-protein-and-renal-buffering-3-v2", "module": "BCH 201", "topic": "Phosphate, protein and renal buffering", "title": "Renal handling of acid", "sub": "Written notes, 5 slides", "sort": 13.73},
  {"id": "own-bch201-clinical-level-acid-base-disorders-1-v2", "module": "BCH 201", "topic": "Clinical level: Acid-base disorders", "title": "Metabolic acidosis and alkalosis", "sub": "Written notes, 5 slides", "sort": 14.71},
  {"id": "own-bch201-clinical-level-acid-base-disorders-2-v2", "module": "BCH 201", "topic": "Clinical level: Acid-base disorders", "title": "Respiratory acidosis and alkalosis", "sub": "Written notes, 5 slides", "sort": 14.72},
  {"id": "own-bch201-clinical-level-acid-base-disorders-3-v2", "module": "BCH 201", "topic": "Clinical level: Acid-base disorders", "title": "Compensation and mixed disorders", "sub": "Written notes, 5 slides", "sort": 14.73},
  {"id": "own-bch201-clinical-level-anion-gap-and-blood-gases-1-v2", "module": "BCH 201", "topic": "Clinical level: Anion gap and blood gases", "title": "The anion gap", "sub": "Written notes, 5 slides", "sort": 15.71},
  {"id": "own-bch201-clinical-level-anion-gap-and-blood-gases-2-v2", "module": "BCH 201", "topic": "Clinical level: Anion gap and blood gases", "title": "Causes of high anion gap acidosis", "sub": "Written notes, 5 slides", "sort": 15.72},
  {"id": "own-bch201-clinical-level-anion-gap-and-blood-gases-3-v2", "module": "BCH 201", "topic": "Clinical level: Anion gap and blood gases", "title": "Reading a blood gas", "sub": "Written notes, 5 slides", "sort": 15.73},
  {"id": "own-bch201-cell-theory-and-methods-of-studying-cell-1-v2", "module": "BCH 201", "topic": "Cell theory and methods of studying cells", "title": "The cell theory", "sub": "Written notes, 5 slides", "sort": 17.71},
  {"id": "own-bch201-cell-theory-and-methods-of-studying-cell-2-v2", "module": "BCH 201", "topic": "Cell theory and methods of studying cells", "title": "Seeing cells", "sub": "Written notes, 5 slides", "sort": 17.72},
  {"id": "own-bch201-cell-theory-and-methods-of-studying-cell-3-v2", "module": "BCH 201", "topic": "Cell theory and methods of studying cells", "title": "Separating cell parts", "sub": "Written notes, 5 slides", "sort": 17.73},
  {"id": "own-bch201-the-nucleus-chromatin-and-ribosomes-1-v2", "module": "BCH 201", "topic": "The nucleus, chromatin and ribosomes", "title": "Nuclear envelope and nucleolus", "sub": "Written notes, 5 slides", "sort": 19.71},
  {"id": "own-bch201-the-nucleus-chromatin-and-ribosomes-2-v2", "module": "BCH 201", "topic": "The nucleus, chromatin and ribosomes", "title": "Chromatin and chromosomes", "sub": "Written notes, 5 slides", "sort": 19.72},
  {"id": "own-bch201-the-nucleus-chromatin-and-ribosomes-3-v2", "module": "BCH 201", "topic": "The nucleus, chromatin and ribosomes", "title": "Ribosomes", "sub": "Written notes, 5 slides", "sort": 19.73},
  {"id": "own-bch201-endoplasmic-reticulum-and-golgi-the-secr-1-v2", "module": "BCH 201", "topic": "Endoplasmic reticulum and Golgi: the secretory pathway", "title": "Rough and smooth endoplasmic reticulum", "sub": "Written notes, 5 slides", "sort": 20.71},
  {"id": "own-bch201-endoplasmic-reticulum-and-golgi-the-secr-2-v2", "module": "BCH 201", "topic": "Endoplasmic reticulum and Golgi: the secretory pathway", "title": "Folding and quality control", "sub": "Written notes, 5 slides", "sort": 20.72},
  {"id": "own-bch201-endoplasmic-reticulum-and-golgi-the-secr-3-v2", "module": "BCH 201", "topic": "Endoplasmic reticulum and Golgi: the secretory pathway", "title": "The Golgi apparatus", "sub": "Written notes, 5 slides", "sort": 20.73},
  {"id": "own-bch201-lysosomes-peroxisomes-and-the-proteasome-1-v2", "module": "BCH 201", "topic": "Lysosomes, peroxisomes and the proteasome", "title": "Lysosomes", "sub": "Written notes, 5 slides", "sort": 21.71},
  {"id": "own-bch201-lysosomes-peroxisomes-and-the-proteasome-2-v2", "module": "BCH 201", "topic": "Lysosomes, peroxisomes and the proteasome", "title": "Peroxisomes", "sub": "Written notes, 5 slides", "sort": 21.72},
  {"id": "own-bch201-lysosomes-peroxisomes-and-the-proteasome-3-v2", "module": "BCH 201", "topic": "Lysosomes, peroxisomes and the proteasome", "title": "The proteasome and ubiquitin", "sub": "Written notes, 5 slides", "sort": 21.73},
  {"id": "own-bch201-mitochondria-and-the-overview-of-cell-re-1-v2", "module": "BCH 201", "topic": "Mitochondria and the overview of cell respiration", "title": "Structure of the mitochondrion", "sub": "Written notes, 5 slides", "sort": 22.71},
  {"id": "own-bch201-mitochondria-and-the-overview-of-cell-re-2-v2", "module": "BCH 201", "topic": "Mitochondria and the overview of cell respiration", "title": "Mitochondrial DNA and inheritance", "sub": "Written notes, 5 slides", "sort": 22.72},
  {"id": "own-bch201-mitochondria-and-the-overview-of-cell-re-3-v2", "module": "BCH 201", "topic": "Mitochondria and the overview of cell respiration", "title": "From food to ATP: an overview", "sub": "Written notes, 5 slides", "sort": 22.73},
  {"id": "own-bch201-the-cytoskeleton-1-v2", "module": "BCH 201", "topic": "The cytoskeleton", "title": "Microfilaments and intermediate filaments", "sub": "Written notes, 5 slides", "sort": 23.71},
  {"id": "own-bch201-the-cytoskeleton-2-v2", "module": "BCH 201", "topic": "The cytoskeleton", "title": "Microtubules and motors", "sub": "Written notes, 5 slides", "sort": 23.72},
  {"id": "own-bch201-the-cytoskeleton-3-v2", "module": "BCH 201", "topic": "The cytoskeleton", "title": "Cytoskeleton and medicine", "sub": "Written notes, 5 slides", "sort": 23.73},
  {"id": "own-bch201-membrane-proteins-junctions-and-transpor-1-v2", "module": "BCH 201", "topic": "Membrane proteins, junctions and transport", "title": "The fluid mosaic membrane", "sub": "Written notes, 5 slides", "sort": 24.71},
  {"id": "own-bch201-membrane-proteins-junctions-and-transpor-2-v2", "module": "BCH 201", "topic": "Membrane proteins, junctions and transport", "title": "Moving across membranes", "sub": "Written notes, 5 slides", "sort": 24.72},
  {"id": "own-bch201-membrane-proteins-junctions-and-transpor-3-v2", "module": "BCH 201", "topic": "Membrane proteins, junctions and transport", "title": "Cell junctions", "sub": "Written notes, 5 slides", "sort": 24.73},
  {"id": "own-bch201-extracellular-matrix-and-cell-adhesion-1-v2", "module": "BCH 201", "topic": "Extracellular matrix and cell adhesion", "title": "Components of the matrix", "sub": "Written notes, 5 slides", "sort": 25.71},
  {"id": "own-bch201-extracellular-matrix-and-cell-adhesion-2-v2", "module": "BCH 201", "topic": "Extracellular matrix and cell adhesion", "title": "Collagen synthesis and its diseases", "sub": "Written notes, 5 slides", "sort": 25.72},
  {"id": "own-bch201-extracellular-matrix-and-cell-adhesion-3-v2", "module": "BCH 201", "topic": "Extracellular matrix and cell adhesion", "title": "Cell adhesion molecules", "sub": "Written notes, 5 slides", "sort": 25.73},
  {"id": "own-bch201-cell-signalling-receptors-and-second-mes-1-v2", "module": "BCH 201", "topic": "Cell signalling: receptors and second messengers", "title": "Signals and receptors", "sub": "Written notes, 5 slides", "sort": 26.71},
  {"id": "own-bch201-cell-signalling-receptors-and-second-mes-2-v2", "module": "BCH 201", "topic": "Cell signalling: receptors and second messengers", "title": "G proteins and second messengers", "sub": "Written notes, 5 slides", "sort": 26.72},
  {"id": "own-bch201-cell-signalling-receptors-and-second-mes-3-v2", "module": "BCH 201", "topic": "Cell signalling: receptors and second messengers", "title": "Switching signals off and drugs", "sub": "Written notes, 5 slides", "sort": 26.73},
  {"id": "own-bch201-cell-cycle-cell-death-and-cancer-1-v2", "module": "BCH 201", "topic": "Cell cycle, cell death and cancer", "title": "The cell cycle", "sub": "Written notes, 5 slides", "sort": 27.71},
  {"id": "own-bch201-cell-cycle-cell-death-and-cancer-2-v2", "module": "BCH 201", "topic": "Cell cycle, cell death and cancer", "title": "Apoptosis and necrosis", "sub": "Written notes, 5 slides", "sort": 27.72},
  {"id": "own-bch201-cell-cycle-cell-death-and-cancer-3-v2", "module": "BCH 201", "topic": "Cell cycle, cell death and cancer", "title": "Cancer biochemistry", "sub": "Written notes, 5 slides", "sort": 27.73},
  {"id": "own-bch201-clinical-level-diseases-of-cell-organell-1-v2", "module": "BCH 201", "topic": "Clinical level: Diseases of cell organelles", "title": "Lysosomal storage diseases", "sub": "Written notes, 5 slides", "sort": 28.71},
  {"id": "own-bch201-clinical-level-diseases-of-cell-organell-2-v2", "module": "BCH 201", "topic": "Clinical level: Diseases of cell organelles", "title": "Peroxisomal disorders", "sub": "Written notes, 5 slides", "sort": 28.72},
  {"id": "own-bch201-clinical-level-diseases-of-cell-organell-3-v2", "module": "BCH 201", "topic": "Clinical level: Diseases of cell organelles", "title": "Mitochondrial and other organelle diseases", "sub": "Written notes, 5 slides", "sort": 28.73},
  {"id": "own-bch201-bioenergetics-free-energy-and-atp-1-v2", "module": "BCH 201", "topic": "Bioenergetics: free energy and ATP", "title": "Free energy", "sub": "Written notes, 5 slides", "sort": 29.71},
  {"id": "own-bch201-bioenergetics-free-energy-and-atp-2-v2", "module": "BCH 201", "topic": "Bioenergetics: free energy and ATP", "title": "ATP and group transfer", "sub": "Written notes, 5 slides", "sort": 29.72},
  {"id": "own-bch201-bioenergetics-free-energy-and-atp-3-v2", "module": "BCH 201", "topic": "Bioenergetics: free energy and ATP", "title": "Oxidation and reduction in metabolism", "sub": "Written notes, 5 slides", "sort": 29.73},
  {"id": "own-bch201-introduction-to-enzymes-1-v2", "module": "BCH 201", "topic": "Introduction to enzymes", "title": "What enzymes are", "sub": "Written notes, 5 slides", "sort": 30.71},
  {"id": "own-bch201-introduction-to-enzymes-2-v2", "module": "BCH 201", "topic": "Introduction to enzymes", "title": "Cofactors and enzyme classes", "sub": "Written notes, 5 slides", "sort": 30.72},
  {"id": "own-bch201-introduction-to-enzymes-3-v2", "module": "BCH 201", "topic": "Introduction to enzymes", "title": "Factors affecting enzyme activity", "sub": "Written notes, 5 slides", "sort": 30.73},
  {"id": "own-bch201-carbohydrates-a-first-overview-1-v2", "module": "BCH 201", "topic": "Carbohydrates: a first overview", "title": "What carbohydrates are", "sub": "Written notes, 5 slides", "sort": 4.71},
  {"id": "own-bch201-carbohydrates-a-first-overview-2-v2", "module": "BCH 201", "topic": "Carbohydrates: a first overview", "title": "Important sugars and polysaccharides", "sub": "Written notes, 5 slides", "sort": 4.72},
  {"id": "own-bch201-carbohydrates-a-first-overview-3-v2", "module": "BCH 201", "topic": "Carbohydrates: a first overview", "title": "Functions of carbohydrates", "sub": "Written notes, 5 slides", "sort": 4.73},
  {"id": "own-bch201-lipids-a-first-overview-1-v2", "module": "BCH 201", "topic": "Lipids: a first overview", "title": "What lipids are", "sub": "Written notes, 5 slides", "sort": 5.71},
  {"id": "own-bch201-lipids-a-first-overview-2-v2", "module": "BCH 201", "topic": "Lipids: a first overview", "title": "Membrane lipids and steroids", "sub": "Written notes, 5 slides", "sort": 5.72},
  {"id": "own-bch201-lipids-a-first-overview-3-v2", "module": "BCH 201", "topic": "Lipids: a first overview", "title": "Functions of lipids", "sub": "Written notes, 5 slides", "sort": 5.73},
  {"id": "own-bch201-amino-acids-and-proteins-a-first-overvie-1-v2", "module": "BCH 201", "topic": "Amino acids and proteins: a first overview", "title": "Amino acids", "sub": "Written notes, 5 slides", "sort": 6.71},
  {"id": "own-bch201-amino-acids-and-proteins-a-first-overvie-2-v2", "module": "BCH 201", "topic": "Amino acids and proteins: a first overview", "title": "Peptide bonds and levels of structure", "sub": "Written notes, 5 slides", "sort": 6.72},
  {"id": "own-bch201-amino-acids-and-proteins-a-first-overvie-3-v2", "module": "BCH 201", "topic": "Amino acids and proteins: a first overview", "title": "Functions of proteins", "sub": "Written notes, 5 slides", "sort": 6.73},
  {"id": "own-bch201-nucleic-acids-and-nucleotides-a-first-ov-1-v2", "module": "BCH 201", "topic": "Nucleic acids and nucleotides: a first overview", "title": "Nucleotides", "sub": "Written notes, 5 slides", "sort": 7.71},
  {"id": "own-bch201-nucleic-acids-and-nucleotides-a-first-ov-2-v2", "module": "BCH 201", "topic": "Nucleic acids and nucleotides: a first overview", "title": "DNA and RNA", "sub": "Written notes, 5 slides", "sort": 7.72},
  {"id": "own-bch201-nucleic-acids-and-nucleotides-a-first-ov-3-v2", "module": "BCH 201", "topic": "Nucleic acids and nucleotides: a first overview", "title": "Other roles of nucleotides", "sub": "Written notes, 5 slides", "sort": 7.73},
  {"id": "own-bch201-from-gene-to-protein-an-overview-1-v2", "module": "BCH 201", "topic": "From gene to protein: an overview", "title": "The central dogma", "sub": "Written notes, 5 slides", "sort": 24.71},
  {"id": "own-bch201-from-gene-to-protein-an-overview-2-v2", "module": "BCH 201", "topic": "From gene to protein: an overview", "title": "Transcription and translation", "sub": "Written notes, 5 slides", "sort": 24.72},
  {"id": "own-bch201-from-gene-to-protein-an-overview-3-v2", "module": "BCH 201", "topic": "From gene to protein: an overview", "title": "Mutations and disease", "sub": "Written notes, 5 slides", "sort": 24.73},
 {"id": "own-bch203-l20-1-v3", "module": "BCH 203", "topic": "Stereochemistry: D and L forms and epimers", "title": "Chirality and stereoisomers", "sub": "Written notes, 5 slides", "sort": 20.71},
 {"id": "own-bch203-l20-2-v3", "module": "BCH 203", "topic": "Stereochemistry: D and L forms and epimers", "title": "D and L forms", "sub": "Written notes, 5 slides", "sort": 20.72},
 {"id": "own-bch203-l20-3-v3", "module": "BCH 203", "topic": "Stereochemistry: D and L forms and epimers", "title": "Epimers", "sub": "Written notes, 5 slides", "sort": 20.73},
 {"id": "own-bch203-l21-1-v3", "module": "BCH 203", "topic": "Aldoses and ketoses: from trioses to hexoses", "title": "Aldoses and ketoses", "sub": "Written notes, 5 slides", "sort": 21.71},
 {"id": "own-bch203-l21-2-v3", "module": "BCH 203", "topic": "Aldoses and ketoses: from trioses to hexoses", "title": "Trioses, tetroses and pentoses", "sub": "Written notes, 5 slides", "sort": 21.72},
 {"id": "own-bch203-l21-3-v3", "module": "BCH 203", "topic": "Aldoses and ketoses: from trioses to hexoses", "title": "The important hexoses", "sub": "Written notes, 5 slides", "sort": 21.73},
 {"id": "own-bch203-l22-1-v3", "module": "BCH 203", "topic": "Mutarotation and optical activity", "title": "Optical activity", "sub": "Written notes, 5 slides", "sort": 22.71},
 {"id": "own-bch203-l22-2-v3", "module": "BCH 203", "topic": "Mutarotation and optical activity", "title": "Mutarotation", "sub": "Written notes, 5 slides", "sort": 22.72},
 {"id": "own-bch203-l22-3-v3", "module": "BCH 203", "topic": "Mutarotation and optical activity", "title": "Optical activity in practice", "sub": "Written notes, 5 slides", "sort": 22.73},
 {"id": "own-bch203-l23-1-v3", "module": "BCH 203", "topic": "Oxidation, reduction and reducing sugars", "title": "Oxidation products of sugars", "sub": "Written notes, 5 slides", "sort": 23.71},
 {"id": "own-bch203-l23-2-v3", "module": "BCH 203", "topic": "Oxidation, reduction and reducing sugars", "title": "Reducing sugars", "sub": "Written notes, 5 slides", "sort": 23.72},
 {"id": "own-bch203-l23-3-v3", "module": "BCH 203", "topic": "Oxidation, reduction and reducing sugars", "title": "Reduction products and sugar alcohols", "sub": "Written notes, 5 slides", "sort": 23.73},
 {"id": "own-bch203-l24-1-v3", "module": "BCH 203", "topic": "Glycosides and sugar derivatives", "title": "The glycosidic bond and glycosides", "sub": "Written notes, 5 slides", "sort": 24.71},
 {"id": "own-bch203-l24-2-v3", "module": "BCH 203", "topic": "Glycosides and sugar derivatives", "title": "Medically important glycosides", "sub": "Written notes, 5 slides", "sort": 24.72},
 {"id": "own-bch203-l24-3-v3", "module": "BCH 203", "topic": "Glycosides and sugar derivatives", "title": "Sugar derivatives", "sub": "Written notes, 5 slides", "sort": 24.73},
 {"id": "own-bch203-l25-1-v3", "module": "BCH 203", "topic": "Starch and glycogen: structure and storage", "title": "Starch", "sub": "Written notes, 5 slides", "sort": 25.71},
 {"id": "own-bch203-l25-2-v3", "module": "BCH 203", "topic": "Starch and glycogen: structure and storage", "title": "Glycogen", "sub": "Written notes, 5 slides", "sort": 25.72},
 {"id": "own-bch203-l25-3-v3", "module": "BCH 203", "topic": "Starch and glycogen: structure and storage", "title": "Digestion and use of starch and glycogen", "sub": "Written notes, 5 slides", "sort": 25.73},
 {"id": "own-bch203-l26-1-v3", "module": "BCH 203", "topic": "Cellulose, chitin, inulin and dextran", "title": "Cellulose and dietary fibre", "sub": "Written notes, 5 slides", "sort": 26.71},
 {"id": "own-bch203-l26-2-v3", "module": "BCH 203", "topic": "Cellulose, chitin, inulin and dextran", "title": "Chitin and other structural polysaccharides", "sub": "Written notes, 5 slides", "sort": 26.72},
 {"id": "own-bch203-l26-3-v3", "module": "BCH 203", "topic": "Cellulose, chitin, inulin and dextran", "title": "Inulin, dextran and other storage polymers", "sub": "Written notes, 5 slides", "sort": 26.73},
 {"id": "own-bch203-l27-1-v3", "module": "BCH 203", "topic": "Heteropolysaccharides: heparin, hyaluronic acid and chondroitin", "title": "Structure of glycosaminoglycans", "sub": "Written notes, 5 slides", "sort": 27.71},
 {"id": "own-bch203-l27-2-v3", "module": "BCH 203", "topic": "Heteropolysaccharides: heparin, hyaluronic acid and chondroitin", "title": "Hyaluronic acid, chondroitin, dermatan and keratan sulphate", "sub": "Written notes, 5 slides", "sort": 27.72},
 {"id": "own-bch203-l27-3-v3", "module": "BCH 203", "topic": "Heteropolysaccharides: heparin, hyaluronic acid and chondroitin", "title": "Heparin and clinical points", "sub": "Written notes, 5 slides", "sort": 27.73},
 {"id": "own-bch203-l28-1-v3", "module": "BCH 203", "topic": "Proteoglycans and the extracellular matrix", "title": "Structure of proteoglycans", "sub": "Written notes, 5 slides", "sort": 28.71},
 {"id": "own-bch203-l28-2-v3", "module": "BCH 203", "topic": "Proteoglycans and the extracellular matrix", "title": "Functions in the extracellular matrix", "sub": "Written notes, 5 slides", "sort": 28.72},
 {"id": "own-bch203-l28-3-v3", "module": "BCH 203", "topic": "Proteoglycans and the extracellular matrix", "title": "Matrix disease", "sub": "Written notes, 5 slides", "sort": 28.73},
 {"id": "own-bch203-l29-1-v3", "module": "BCH 203", "topic": "Digestion of carbohydrates", "title": "Mouth and stomach to pancreas", "sub": "Written notes, 5 slides", "sort": 29.71},
 {"id": "own-bch203-l29-2-v3", "module": "BCH 203", "topic": "Digestion of carbohydrates", "title": "Brush border enzymes", "sub": "Written notes, 5 slides", "sort": 29.72},
 {"id": "own-bch203-l29-3-v3", "module": "BCH 203", "topic": "Digestion of carbohydrates", "title": "Undigested carbohydrate and clinical points", "sub": "Written notes, 5 slides", "sort": 29.73},
 {"id": "own-bch203-l30-1-v3", "module": "BCH 203", "topic": "Absorption of sugars: SGLT and GLUT transporters", "title": "Intestinal absorption", "sub": "Written notes, 5 slides", "sort": 30.71},
 {"id": "own-bch203-l30-2-v3", "module": "BCH 203", "topic": "Absorption of sugars: SGLT and GLUT transporters", "title": "The GLUT family", "sub": "Written notes, 5 slides", "sort": 30.72},
 {"id": "own-bch203-l30-3-v3", "module": "BCH 203", "topic": "Absorption of sugars: SGLT and GLUT transporters", "title": "Reabsorption in the kidney", "sub": "Written notes, 5 slides", "sort": 30.73},
 {"id": "own-bch203-l31-1-v3", "module": "BCH 203", "topic": "Overview of glycolysis", "title": "The pathway and its stages", "sub": "Written notes, 5 slides", "sort": 31.71},
 {"id": "own-bch203-l31-2-v3", "module": "BCH 203", "topic": "Overview of glycolysis", "title": "Regulation", "sub": "Written notes, 5 slides", "sort": 31.72},
 {"id": "own-bch203-l31-3-v3", "module": "BCH 203", "topic": "Overview of glycolysis", "title": "Fate of pyruvate and clinical points", "sub": "Written notes, 5 slides", "sort": 31.73},
 {"id": "own-bch203-l32-1-v3", "module": "BCH 203", "topic": "Insulin, glucagon and blood glucose control", "title": "Insulin", "sub": "Written notes, 5 slides", "sort": 32.71},
 {"id": "own-bch203-l32-2-v3", "module": "BCH 203", "topic": "Insulin, glucagon and blood glucose control", "title": "Glucagon and counter-regulatory hormones", "sub": "Written notes, 5 slides", "sort": 32.72},
 {"id": "own-bch203-l32-3-v3", "module": "BCH 203", "topic": "Insulin, glucagon and blood glucose control", "title": "Fed state, fasting state and diabetes", "sub": "Written notes, 5 slides", "sort": 32.73},
 {"id": "own-bch203-l33-1-v3", "module": "BCH 203", "topic": "Lactose intolerance and disaccharidase deficiency", "title": "Lactase and lactose", "sub": "Written notes, 5 slides", "sort": 33.71},
 {"id": "own-bch203-l33-2-v3", "module": "BCH 203", "topic": "Lactose intolerance and disaccharidase deficiency", "title": "Types and symptoms", "sub": "Written notes, 5 slides", "sort": 33.72},
 {"id": "own-bch203-l33-3-v3", "module": "BCH 203", "topic": "Lactose intolerance and disaccharidase deficiency", "title": "Diagnosis and management", "sub": "Written notes, 5 slides", "sort": 33.73},
 {"id": "own-bch203-l34-1-v3", "module": "BCH 203", "topic": "Fructose and galactose metabolism", "title": "Fructose metabolism", "sub": "Written notes, 5 slides", "sort": 34.71},
 {"id": "own-bch203-l34-2-v3", "module": "BCH 203", "topic": "Fructose and galactose metabolism", "title": "Galactose metabolism", "sub": "Written notes, 5 slides", "sort": 34.72},
 {"id": "own-bch203-l34-3-v3", "module": "BCH 203", "topic": "Fructose and galactose metabolism", "title": "Clinical comparison and testing", "sub": "Written notes, 5 slides", "sort": 34.73},
 {"id": "own-bch203-l35-1-v3", "module": "BCH 203", "topic": "The pentose phosphate pathway", "title": "Purpose and oxidative phase", "sub": "Written notes, 5 slides", "sort": 35.71},
 {"id": "own-bch203-l35-2-v3", "module": "BCH 203", "topic": "The pentose phosphate pathway", "title": "Non-oxidative phase and uses of NADPH", "sub": "Written notes, 5 slides", "sort": 35.72},
 {"id": "own-bch203-l35-3-v3", "module": "BCH 203", "topic": "The pentose phosphate pathway", "title": "G6PD deficiency", "sub": "Written notes, 5 slides", "sort": 35.73},
 {"id": "own-bch203-l36-1-v3", "module": "BCH 203", "topic": "Glycogen synthesis and breakdown", "title": "Glycogenesis", "sub": "Written notes, 5 slides", "sort": 36.71},
 {"id": "own-bch203-l36-2-v3", "module": "BCH 203", "topic": "Glycogen synthesis and breakdown", "title": "Glycogenolysis", "sub": "Written notes, 5 slides", "sort": 36.72},
 {"id": "own-bch203-l36-3-v3", "module": "BCH 203", "topic": "Glycogen synthesis and breakdown", "title": "Hormonal control", "sub": "Written notes, 5 slides", "sort": 36.73},
 {"id": "own-bch203-l37-1-v3", "module": "BCH 203", "topic": "Gluconeogenesis and the Cori cycle", "title": "Gluconeogenesis: substrates and sites", "sub": "Written notes, 5 slides", "sort": 37.71},
 {"id": "own-bch203-l37-2-v3", "module": "BCH 203", "topic": "Gluconeogenesis and the Cori cycle", "title": "The four bypass enzymes", "sub": "Written notes, 5 slides", "sort": 37.72},
 {"id": "own-bch203-l37-3-v3", "module": "BCH 203", "topic": "Gluconeogenesis and the Cori cycle", "title": "Cori cycle, alanine cycle and clinical points", "sub": "Written notes, 5 slides", "sort": 37.73},
 {"id": "own-bch203-l38-1-v3", "module": "BCH 203", "topic": "Glycogen storage diseases", "title": "Liver-type glycogen storage diseases", "sub": "Written notes, 5 slides", "sort": 38.71},
 {"id": "own-bch203-l38-2-v3", "module": "BCH 203", "topic": "Glycogen storage diseases", "title": "Muscle-type glycogen storage diseases", "sub": "Written notes, 5 slides", "sort": 38.72},
 {"id": "own-bch203-l38-3-v3", "module": "BCH 203", "topic": "Glycogen storage diseases", "title": "Diagnosis and approach", "sub": "Written notes, 5 slides", "sort": 38.73},
 {"id": "own-bch203-l39-1-v3", "module": "BCH 203", "topic": "Pyruvate dehydrogenase and the fate of pyruvate", "title": "The pyruvate dehydrogenase complex", "sub": "Written notes, 5 slides", "sort": 39.71},
 {"id": "own-bch203-l39-2-v3", "module": "BCH 203", "topic": "Pyruvate dehydrogenase and the fate of pyruvate", "title": "Regulation", "sub": "Written notes, 5 slides", "sort": 39.72},
 {"id": "own-bch203-l39-3-v3", "module": "BCH 203", "topic": "Pyruvate dehydrogenase and the fate of pyruvate", "title": "Deficiency and thiamine lack", "sub": "Written notes, 5 slides", "sort": 39.73},
 {"id": "own-bch203-l40-1-v3", "module": "BCH 203", "topic": "The citric acid (TCA) cycle", "title": "Reactions of the cycle", "sub": "Written notes, 5 slides", "sort": 40.71},
 {"id": "own-bch203-l40-2-v3", "module": "BCH 203", "topic": "The citric acid (TCA) cycle", "title": "Energy yield and regulation", "sub": "Written notes, 5 slides", "sort": 40.72},
 {"id": "own-bch203-l40-3-v3", "module": "BCH 203", "topic": "The citric acid (TCA) cycle", "title": "Anaplerosis and links to other pathways", "sub": "Written notes, 5 slides", "sort": 40.73},
 {"id": "own-bch203-l41-1-v3", "module": "BCH 203", "topic": "Electron transport chain and oxidative phosphorylation", "title": "Components of the chain", "sub": "Written notes, 5 slides", "sort": 41.71},
 {"id": "own-bch203-l41-2-v3", "module": "BCH 203", "topic": "Electron transport chain and oxidative phosphorylation", "title": "Chemiosmosis and ATP synthase", "sub": "Written notes, 5 slides", "sort": 41.72},
 {"id": "own-bch203-l41-3-v3", "module": "BCH 203", "topic": "Electron transport chain and oxidative phosphorylation", "title": "Inhibitors, uncouplers and oxygen radicals", "sub": "Written notes, 5 slides", "sort": 41.73},
 {"id": "own-bch203-l42-1-v3", "module": "BCH 203", "topic": "Shuttles, ATP yield and energy balance", "title": "Shuttles and transporters", "sub": "Written notes, 5 slides", "sort": 42.71},
 {"id": "own-bch203-l42-2-v3", "module": "BCH 203", "topic": "Shuttles, ATP yield and energy balance", "title": "ATP yield of glucose", "sub": "Written notes, 5 slides", "sort": 42.72},
 {"id": "own-bch203-l42-3-v3", "module": "BCH 203", "topic": "Shuttles, ATP yield and energy balance", "title": "Energy balance and clinical links", "sub": "Written notes, 5 slides", "sort": 42.73},
 {"id": "own-bch205-l1-1-v1", "module": "BCH 205", "topic": "Amino acid structure and properties", "title": "General structure of the alpha amino acid", "sub": "Written notes, 5 slides", "sort": 1.71},
 {"id": "own-bch205-l1-2-v1", "module": "BCH 205", "topic": "Amino acid structure and properties", "title": "Acid-base behaviour and optical properties", "sub": "Written notes, 5 slides", "sort": 1.72},
 {"id": "own-bch205-l1-3-v1", "module": "BCH 205", "topic": "Amino acid structure and properties", "title": "Side chain groups and their roles", "sub": "Written notes, 5 slides", "sort": 1.73},
 {"id": "own-bch205-l1-4-v1", "module": "BCH 205", "topic": "Amino acid structure and properties", "title": "Essential, non-essential and conditionally essential amino acids", "sub": "Written notes, 5 slides", "sort": 1.74},
 {"id": "own-bch205-l2-1-v1", "module": "BCH 205", "topic": "Classifying amino acids", "title": "Classification by side chain polarity", "sub": "Written notes, 5 slides", "sort": 2.71},
 {"id": "own-bch205-l2-2-v1", "module": "BCH 205", "topic": "Classifying amino acids", "title": "Classification by metabolic fate and nutrition", "sub": "Written notes, 5 slides", "sort": 2.72},
 {"id": "own-bch205-l2-3-v1", "module": "BCH 205", "topic": "Classifying amino acids", "title": "Chemical properties, solubility and detection", "sub": "Written notes, 5 slides", "sort": 2.73},
 {"id": "own-bch205-l2-4-v1", "module": "BCH 205", "topic": "Classifying amino acids", "title": "Clinical disorders of amino acid transport and handling", "sub": "Written notes, 5 slides", "sort": 2.74},
 {"id": "own-bch205-l3-1-v1", "module": "BCH 205", "topic": "Functions of amino acids, peptide bond and active peptides", "title": "The peptide bond", "sub": "Written notes, 5 slides", "sort": 3.71},
 {"id": "own-bch205-l3-2-v1", "module": "BCH 205", "topic": "Functions of amino acids, peptide bond and active peptides", "title": "Glutathione, the key tripeptide", "sub": "Written notes, 5 slides", "sort": 3.72},
 {"id": "own-bch205-l3-3-v1", "module": "BCH 205", "topic": "Functions of amino acids, peptide bond and active peptides", "title": "Biologically active peptides", "sub": "Written notes, 5 slides", "sort": 3.73},
 {"id": "own-bch205-l3-4-v1", "module": "BCH 205", "topic": "Functions of amino acids, peptide bond and active peptides", "title": "Peptide synthesis and clinical peptide tests", "sub": "Written notes, 5 slides", "sort": 3.74},
 {"id": "own-bch205-l3-5-v1", "module": "BCH 205", "topic": "Functions of amino acids, peptide bond and active peptides", "title": "Peptides as drugs and the digestion of peptides", "sub": "Written notes, 5 slides", "sort": 3.75},
 {"id": "own-bch205-l4-1-v1", "module": "BCH 205", "topic": "Inborn errors of amino acid metabolism", "title": "Phenylalanine and tyrosine disorders", "sub": "Written notes, 5 slides", "sort": 4.71},
 {"id": "own-bch205-l4-2-v1", "module": "BCH 205", "topic": "Inborn errors of amino acid metabolism", "title": "Branched-chain, sulphur and urea cycle disorders", "sub": "Written notes, 5 slides", "sort": 4.72},
 {"id": "own-bch205-l4-3-v1", "module": "BCH 205", "topic": "Inborn errors of amino acid metabolism", "title": "Other inborn errors and their diagnosis", "sub": "Written notes, 5 slides", "sort": 4.73},
 {"id": "own-bch205-l4-4-v1", "module": "BCH 205", "topic": "Inborn errors of amino acid metabolism", "title": "Nitrogen metabolism and the urea cycle", "sub": "Written notes, 5 slides", "sort": 4.74},
 {"id": "own-bch205-l5-1-v1", "module": "BCH 205", "topic": "Levels of protein structure", "title": "Primary structure", "sub": "Written notes, 5 slides", "sort": 5.71},
 {"id": "own-bch205-l5-2-v1", "module": "BCH 205", "topic": "Levels of protein structure", "title": "Secondary structure: alpha helix, beta sheet and turns", "sub": "Written notes, 5 slides", "sort": 5.72},
 {"id": "own-bch205-l5-3-v1", "module": "BCH 205", "topic": "Levels of protein structure", "title": "Tertiary and quaternary structure", "sub": "Written notes, 5 slides", "sort": 5.73},
 {"id": "own-bch205-l5-4-v1", "module": "BCH 205", "topic": "Levels of protein structure", "title": "Fibrous proteins: collagen, keratin and elastin", "sub": "Written notes, 5 slides", "sort": 5.74},
 {"id": "own-bch205-l6-1-v1", "module": "BCH 205", "topic": "Studying primary structure and protein sequencing", "title": "Why and how proteins are purified", "sub": "Written notes, 5 slides", "sort": 6.71},
 {"id": "own-bch205-l6-2-v1", "module": "BCH 205", "topic": "Studying primary structure and protein sequencing", "title": "Determining composition and the N-terminus", "sub": "Written notes, 5 slides", "sort": 6.72},
 {"id": "own-bch205-l6-3-v1", "module": "BCH 205", "topic": "Studying primary structure and protein sequencing", "title": "Breaking the chain: enzymes, chemical cleavage and disulphides", "sub": "Written notes, 5 slides", "sort": 6.73},
 {"id": "own-bch205-l6-4-v1", "module": "BCH 205", "topic": "Studying primary structure and protein sequencing", "title": "Modern sequencing: mass spectrometry, genes and proteomics", "sub": "Written notes, 5 slides", "sort": 6.74},
 {"id": "own-bch205-l7-1-v1", "module": "BCH 205", "topic": "Denaturation, misfolding and haemoglobinopathies", "title": "Protein denaturation", "sub": "Written notes, 5 slides", "sort": 7.71},
 {"id": "own-bch205-l7-2-v1", "module": "BCH 205", "topic": "Denaturation, misfolding and haemoglobinopathies", "title": "Protein folding, chaperones and misfolding", "sub": "Written notes, 5 slides", "sort": 7.72},
 {"id": "own-bch205-l7-3-v1", "module": "BCH 205", "topic": "Denaturation, misfolding and haemoglobinopathies", "title": "Haemoglobin structure and oxygen binding", "sub": "Written notes, 5 slides", "sort": 7.73},
 {"id": "own-bch205-l7-4-v1", "module": "BCH 205", "topic": "Denaturation, misfolding and haemoglobinopathies", "title": "Haemoglobinopathies: sickle cell disease, thalassaemias and variants", "sub": "Written notes, 5 slides", "sort": 7.74},
 {"id": "own-bch205-l8-1-v1", "module": "BCH 205", "topic": "Acid-base properties and the isoelectric point", "title": "Zwitterions and ionisation", "sub": "Written notes, 5 slides", "sort": 8.71},
 {"id": "own-bch205-l8-2-v1", "module": "BCH 205", "topic": "Acid-base properties and the isoelectric point", "title": "The isoelectric point", "sub": "Written notes, 5 slides", "sort": 8.72},
 {"id": "own-bch205-l8-3-v1", "module": "BCH 205", "topic": "Acid-base properties and the isoelectric point", "title": "Titration and buffering", "sub": "Written notes, 5 slides", "sort": 8.73},
 {"id": "own-bch205-l9-1-v1", "module": "BCH 205", "topic": "Essential amino acids and protein nutrition", "title": "Essential and non-essential amino acids", "sub": "Written notes, 5 slides", "sort": 9.71},
 {"id": "own-bch205-l9-2-v1", "module": "BCH 205", "topic": "Essential amino acids and protein nutrition", "title": "Nitrogen balance and protein quality", "sub": "Written notes, 5 slides", "sort": 9.72},
 {"id": "own-bch205-l9-3-v1", "module": "BCH 205", "topic": "Essential amino acids and protein nutrition", "title": "Protein energy malnutrition", "sub": "Written notes, 5 slides", "sort": 9.73},
 {"id": "own-bch205-l10-1-v1", "module": "BCH 205", "topic": "Protein digestion and the amino acid pool", "title": "Digestion of dietary protein", "sub": "Written notes, 5 slides", "sort": 10.71},
 {"id": "own-bch205-l10-2-v1", "module": "BCH 205", "topic": "Protein digestion and the amino acid pool", "title": "Absorption of amino acids and peptides", "sub": "Written notes, 5 slides", "sort": 10.72},
 {"id": "own-bch205-l10-3-v1", "module": "BCH 205", "topic": "Protein digestion and the amino acid pool", "title": "The amino acid pool", "sub": "Written notes, 5 slides", "sort": 10.73},
 {"id": "own-bch205-l11-1-v1", "module": "BCH 205", "topic": "Transamination and oxidative deamination", "title": "Transamination", "sub": "Written notes, 5 slides", "sort": 11.71},
 {"id": "own-bch205-l11-2-v1", "module": "BCH 205", "topic": "Transamination and oxidative deamination", "title": "Oxidative deamination and ammonia", "sub": "Written notes, 5 slides", "sort": 11.72},
 {"id": "own-bch205-l11-3-v1", "module": "BCH 205", "topic": "Transamination and oxidative deamination", "title": "Clinical use of transaminases", "sub": "Written notes, 5 slides", "sort": 11.73},
 {"id": "own-bch205-l12-1-v1", "module": "BCH 205", "topic": "The urea cycle and hyperammonaemia", "title": "Steps of the urea cycle", "sub": "Written notes, 5 slides", "sort": 12.71},
 {"id": "own-bch205-l12-2-v1", "module": "BCH 205", "topic": "The urea cycle and hyperammonaemia", "title": "Regulation and the links", "sub": "Written notes, 5 slides", "sort": 12.72},
 {"id": "own-bch205-l12-3-v1", "module": "BCH 205", "topic": "The urea cycle and hyperammonaemia", "title": "Urea cycle defects and hyperammonaemia", "sub": "Written notes, 5 slides", "sort": 12.73},
 {"id": "own-bch205-l13-1-v1", "module": "BCH 205", "topic": "Glucogenic and ketogenic amino acids", "title": "Glucogenic and ketogenic classes", "sub": "Written notes, 5 slides", "sort": 13.71},
 {"id": "own-bch205-l13-2-v1", "module": "BCH 205", "topic": "Glucogenic and ketogenic amino acids", "title": "Branched-chain and sulphur amino acids", "sub": "Written notes, 5 slides", "sort": 13.72},
 {"id": "own-bch205-l13-3-v1", "module": "BCH 205", "topic": "Glucogenic and ketogenic amino acids", "title": "Aromatic amino acid catabolism and its disorders", "sub": "Written notes, 5 slides", "sort": 13.73},
 {"id": "own-bch205-l14-1-v1", "module": "BCH 205", "topic": "Amino acids as precursors of specialised compounds", "title": "Neurotransmitters and hormones", "sub": "Written notes, 5 slides", "sort": 14.71},
 {"id": "own-bch205-l14-2-v1", "module": "BCH 205", "topic": "Amino acids as precursors of specialised compounds", "title": "Haem, creatine and glycine derivatives", "sub": "Written notes, 5 slides", "sort": 14.72},
 {"id": "own-bch205-l14-3-v1", "module": "BCH 205", "topic": "Amino acids as precursors of specialised compounds", "title": "Nitric oxide, glutathione and other products", "sub": "Written notes, 5 slides", "sort": 14.73},
 {"id": "own-bch209-l1-1-v1", "module": "BCH 209", "topic": "Dietary lipids: digestion and absorption", "title": "Classification and functions of lipids", "sub": "Written notes, 5 slides", "sort": 1.71},
 {"id": "own-bch209-l1-2-v1", "module": "BCH 209", "topic": "Dietary lipids: digestion and absorption", "title": "Digestion of dietary lipids", "sub": "Written notes, 5 slides", "sort": 1.72},
 {"id": "own-bch209-l1-3-v1", "module": "BCH 209", "topic": "Dietary lipids: digestion and absorption", "title": "Absorption: micelles, chylomicron assembly and bile salt cycling", "sub": "Written notes, 5 slides", "sort": 1.73},
 {"id": "own-bch209-l1-4-v1", "module": "BCH 209", "topic": "Dietary lipids: digestion and absorption", "title": "Disorders of lipid digestion and absorption", "sub": "Written notes, 5 slides", "sort": 1.74},
 {"id": "own-bch209-l2-1-v1", "module": "BCH 209", "topic": "Lipoproteins and their metabolism", "title": "Lipoprotein structure and classes", "sub": "Written notes, 5 slides", "sort": 2.71},
 {"id": "own-bch209-l2-2-v1", "module": "BCH 209", "topic": "Lipoproteins and their metabolism", "title": "Exogenous pathway: chylomicron metabolism", "sub": "Written notes, 5 slides", "sort": 2.72},
 {"id": "own-bch209-l2-3-v1", "module": "BCH 209", "topic": "Lipoproteins and their metabolism", "title": "Endogenous pathway: VLDL, IDL and LDL", "sub": "Written notes, 5 slides", "sort": 2.73},
 {"id": "own-bch209-l2-4-v1", "module": "BCH 209", "topic": "Lipoproteins and their metabolism", "title": "HDL and reverse cholesterol transport", "sub": "Written notes, 5 slides", "sort": 2.74},
 {"id": "own-bch209-l3-1-v1", "module": "BCH 209", "topic": "Clinical correlates: dyslipidaemias and lipid disorders", "title": "Primary hypercholesterolaemia and atherosclerosis", "sub": "Written notes, 5 slides", "sort": 3.71},
 {"id": "own-bch209-l3-2-v1", "module": "BCH 209", "topic": "Clinical correlates: dyslipidaemias and lipid disorders", "title": "Hypertriglyceridaemia and mixed dyslipidaemias", "sub": "Written notes, 5 slides", "sort": 3.72},
 {"id": "own-bch209-l3-3-v1", "module": "BCH 209", "topic": "Clinical correlates: dyslipidaemias and lipid disorders", "title": "Other lipid disorders: sphingolipidoses and lysosomal storage", "sub": "Written notes, 5 slides", "sort": 3.73},
 {"id": "own-bch209-l3-4-v1", "module": "BCH 209", "topic": "Clinical correlates: dyslipidaemias and lipid disorders", "title": "Lipid disorders of the liver, fat metabolism and obesity", "sub": "Written notes, 5 slides", "sort": 3.74},
 {"id": "own-bch209-l4-1-v1", "module": "BCH 209", "topic": "The lipid profile in diagnosis and treatment", "title": "Measuring the lipid profile", "sub": "Written notes, 5 slides", "sort": 4.71},
 {"id": "own-bch209-l4-2-v1", "module": "BCH 209", "topic": "The lipid profile in diagnosis and treatment", "title": "Reference ranges, targets and risk assessment", "sub": "Written notes, 5 slides", "sort": 4.72},
 {"id": "own-bch209-l4-3-v1", "module": "BCH 209", "topic": "The lipid profile in diagnosis and treatment", "title": "Treatment: lifestyle and drugs", "sub": "Written notes, 5 slides", "sort": 4.73},
 {"id": "own-bch209-l4-4-v1", "module": "BCH 209", "topic": "The lipid profile in diagnosis and treatment", "title": "Using the lipid profile in diagnosis and follow-up", "sub": "Written notes, 5 slides", "sort": 4.74},
 {"id": "own-bch209-l5-1-v1", "module": "BCH 209", "topic": "Fatty acids and the mobilisation of stored fat", "title": "Structure and naming of fatty acids", "sub": "Written notes, 5 slides", "sort": 5.71},
 {"id": "own-bch209-l5-2-v1", "module": "BCH 209", "topic": "Fatty acids and the mobilisation of stored fat", "title": "Lipolysis in adipose tissue", "sub": "Written notes, 5 slides", "sort": 5.72},
 {"id": "own-bch209-l5-3-v1", "module": "BCH 209", "topic": "Fatty acids and the mobilisation of stored fat", "title": "Activation and transport into mitochondria", "sub": "Written notes, 5 slides", "sort": 5.73},
 {"id": "own-bch209-l6-1-v1", "module": "BCH 209", "topic": "Beta-oxidation of fatty acids", "title": "The steps of beta-oxidation", "sub": "Written notes, 5 slides", "sort": 6.71},
 {"id": "own-bch209-l6-2-v1", "module": "BCH 209", "topic": "Beta-oxidation of fatty acids", "title": "Energy yield of fatty acid oxidation", "sub": "Written notes, 5 slides", "sort": 6.72},
 {"id": "own-bch209-l6-3-v1", "module": "BCH 209", "topic": "Beta-oxidation of fatty acids", "title": "Special oxidation pathways and disorders", "sub": "Written notes, 5 slides", "sort": 6.73},
 {"id": "own-bch209-l7-1-v1", "module": "BCH 209", "topic": "Ketone bodies: ketogenesis and ketoacidosis", "title": "Synthesis of ketone bodies", "sub": "Written notes, 5 slides", "sort": 7.71},
 {"id": "own-bch209-l7-2-v1", "module": "BCH 209", "topic": "Ketone bodies: ketogenesis and ketoacidosis", "title": "Use of ketone bodies by tissues", "sub": "Written notes, 5 slides", "sort": 7.72},
 {"id": "own-bch209-l7-3-v1", "module": "BCH 209", "topic": "Ketone bodies: ketogenesis and ketoacidosis", "title": "Ketoacidosis", "sub": "Written notes, 5 slides", "sort": 7.73},
 {"id": "own-bch209-l8-1-v1", "module": "BCH 209", "topic": "Fatty acid synthesis", "title": "Acetyl CoA carboxylase and the synthesis pathway", "sub": "Written notes, 5 slides", "sort": 8.71},
 {"id": "own-bch209-l8-2-v1", "module": "BCH 209", "topic": "Fatty acid synthesis", "title": "Regulation of fatty acid synthesis", "sub": "Written notes, 5 slides", "sort": 8.72},
 {"id": "own-bch209-l8-3-v1", "module": "BCH 209", "topic": "Fatty acid synthesis", "title": "Comparing synthesis with oxidation", "sub": "Written notes, 5 slides", "sort": 8.73},
 {"id": "own-bch209-l9-1-v1", "module": "BCH 209", "topic": "Triglycerides, phospholipids and glycolipids", "title": "Synthesis and storage of triglyceride", "sub": "Written notes, 5 slides", "sort": 9.71},
 {"id": "own-bch209-l9-2-v1", "module": "BCH 209", "topic": "Triglycerides, phospholipids and glycolipids", "title": "Phospholipids", "sub": "Written notes, 5 slides", "sort": 9.72},
 {"id": "own-bch209-l9-3-v1", "module": "BCH 209", "topic": "Triglycerides, phospholipids and glycolipids", "title": "Sphingolipids and glycolipids", "sub": "Written notes, 5 slides", "sort": 9.73},
 {"id": "own-bch209-l10-1-v1", "module": "BCH 209", "topic": "Cholesterol synthesis and its regulation", "title": "The pathway of cholesterol synthesis", "sub": "Written notes, 5 slides", "sort": 10.71},
 {"id": "own-bch209-l10-2-v1", "module": "BCH 209", "topic": "Cholesterol synthesis and its regulation", "title": "Regulation of HMG CoA reductase", "sub": "Written notes, 5 slides", "sort": 10.72},
 {"id": "own-bch209-l10-3-v1", "module": "BCH 209", "topic": "Cholesterol synthesis and its regulation", "title": "Fates of cholesterol", "sub": "Written notes, 5 slides", "sort": 10.73},
 {"id": "own-bch209-l11-1-v1", "module": "BCH 209", "topic": "Bile acids, bile salts and the enterohepatic circulation", "title": "Synthesis of bile acids", "sub": "Written notes, 5 slides", "sort": 11.71},
 {"id": "own-bch209-l11-2-v1", "module": "BCH 209", "topic": "Bile acids, bile salts and the enterohepatic circulation", "title": "The enterohepatic circulation", "sub": "Written notes, 5 slides", "sort": 11.72},
 {"id": "own-bch209-l11-3-v1", "module": "BCH 209", "topic": "Bile acids, bile salts and the enterohepatic circulation", "title": "Gallstones and cholestasis", "sub": "Written notes, 5 slides", "sort": 11.73},
 {"id": "own-bch209-l12-1-v1", "module": "BCH 209", "topic": "Essential fatty acids and eicosanoids", "title": "Polyunsaturated fatty acid families", "sub": "Written notes, 5 slides", "sort": 12.71},
 {"id": "own-bch209-l12-2-v1", "module": "BCH 209", "topic": "Essential fatty acids and eicosanoids", "title": "Prostaglandins, thromboxanes and leukotrienes", "sub": "Written notes, 5 slides", "sort": 12.72},
 {"id": "own-bch209-l12-3-v1", "module": "BCH 209", "topic": "Essential fatty acids and eicosanoids", "title": "Aspirin, NSAIDs and the clinical picture", "sub": "Written notes, 5 slides", "sort": 12.73},
 {"id": "own-bch209-l13-1-v1", "module": "BCH 209", "topic": "Integration of lipid metabolism, obesity and metabolic syndrome", "title": "Fed and fasting states", "sub": "Written notes, 5 slides", "sort": 13.71},
 {"id": "own-bch209-l13-2-v1", "module": "BCH 209", "topic": "Integration of lipid metabolism, obesity and metabolic syndrome", "title": "Obesity", "sub": "Written notes, 5 slides", "sort": 13.72},
 {"id": "own-bch209-l13-3-v1", "module": "BCH 209", "topic": "Integration of lipid metabolism, obesity and metabolic syndrome", "title": "Metabolic syndrome and fatty liver", "sub": "Written notes, 5 slides", "sort": 13.73},
 {"id": "own-ana205-l10-1-v1", "module": "ANA 205", "topic": "Introduction: periods, trimesters and the timeline", "title": "What embryology is and how pregnancy is dated", "sub": "Written notes, 5 slides", "sort": 10.71},
 {"id": "own-ana205-l10-2-v1", "module": "ANA 205", "topic": "Introduction: periods, trimesters and the timeline", "title": "Overview of the major events by week", "sub": "Written notes, 5 slides", "sort": 10.72},
 {"id": "own-ana205-l10-3-v1", "module": "ANA 205", "topic": "Introduction: periods, trimesters and the timeline", "title": "Study methods, imaging and ethics of embryology", "sub": "Written notes, 5 slides", "sort": 10.73},
 {"id": "own-ana205-l10-4-v1", "module": "ANA 205", "topic": "Introduction: periods, trimesters and the timeline", "title": "Reading an embryology question: from LMP to clinical case", "sub": "Written notes, 5 slides", "sort": 10.74},
 {"id": "own-ana205-l20-1-v1", "module": "ANA 205", "topic": "Spermatogenesis", "title": "Primordial germ cells and the testis", "sub": "Written notes, 5 slides", "sort": 20.71},
 {"id": "own-ana205-l20-2-v1", "module": "ANA 205", "topic": "Spermatogenesis", "title": "Meiosis I and II in the male", "sub": "Written notes, 5 slides", "sort": 20.72},
 {"id": "own-ana205-l20-3-v1", "module": "ANA 205", "topic": "Spermatogenesis", "title": "Regulation of spermatogenesis and temperature", "sub": "Written notes, 5 slides", "sort": 20.73},
 {"id": "own-ana205-l20-4-v1", "module": "ANA 205", "topic": "Spermatogenesis", "title": "Male reproductive tract and its development", "sub": "Written notes, 5 slides", "sort": 20.74},
 {"id": "own-ana205-l30-1-v1", "module": "ANA 205", "topic": "Sertoli cells and the mature sperm", "title": "Sertoli cells: structure and the blood-testis barrier", "sub": "Written notes, 5 slides", "sort": 30.71},
 {"id": "own-ana205-l30-2-v1", "module": "ANA 205", "topic": "Sertoli cells and the mature sperm", "title": "Hormonal functions of Sertoli and Leydig cells", "sub": "Written notes, 5 slides", "sort": 30.72},
 {"id": "own-ana205-l30-3-v1", "module": "ANA 205", "topic": "Sertoli cells and the mature sperm", "title": "Spermiogenesis: forming the sperm", "sub": "Written notes, 5 slides", "sort": 30.73},
 {"id": "own-ana205-l30-4-v1", "module": "ANA 205", "topic": "Sertoli cells and the mature sperm", "title": "The mature sperm and semen analysis", "sub": "Written notes, 5 slides", "sort": 30.74},
 {"id": "own-ana205-l40-1-v1", "module": "ANA 205", "topic": "Gametogenesis: oogenesis and chromosome errors", "title": "Oogenesis before birth", "sub": "Written notes, 5 slides", "sort": 40.71},
 {"id": "own-ana205-l40-2-v1", "module": "ANA 205", "topic": "Gametogenesis: oogenesis and chromosome errors", "title": "Follicular development and the oocyte", "sub": "Written notes, 5 slides", "sort": 40.72},
 {"id": "own-ana205-l40-3-v1", "module": "ANA 205", "topic": "Gametogenesis: oogenesis and chromosome errors", "title": "Chromosomes, meiosis and aneuploidy", "sub": "Written notes, 5 slides", "sort": 40.73},
 {"id": "own-ana205-l40-4-v1", "module": "ANA 205", "topic": "Gametogenesis: oogenesis and chromosome errors", "title": "Oogenesis versus spermatogenesis and infertility", "sub": "Written notes, 5 slides", "sort": 40.74},
 {"id": "own-ana205-l50-1-v1", "module": "ANA 205", "topic": "The ovarian cycle", "title": "Hypothalamic-pituitary-ovarian axis", "sub": "Written notes, 5 slides", "sort": 50.71},
 {"id": "own-ana205-l50-2-v1", "module": "ANA 205", "topic": "The ovarian cycle", "title": "Follicular phase and ovulation", "sub": "Written notes, 5 slides", "sort": 50.72},
 {"id": "own-ana205-l50-3-v1", "module": "ANA 205", "topic": "The ovarian cycle", "title": "The luteal phase and corpus luteum", "sub": "Written notes, 5 slides", "sort": 50.73},
 {"id": "own-ana205-l50-4-v1", "module": "ANA 205", "topic": "The ovarian cycle", "title": "Ovarian anatomy, blood supply and disorders", "sub": "Written notes, 5 slides", "sort": 50.74},
 {"id": "own-ana205-l60-1-v1", "module": "ANA 205", "topic": "Phases of the uterine cycle", "title": "Overview of the uterine (menstrual) cycle", "sub": "Written notes, 5 slides", "sort": 60.71},
 {"id": "own-ana205-l60-2-v1", "module": "ANA 205", "topic": "Phases of the uterine cycle", "title": "Menstrual and proliferative phases", "sub": "Written notes, 5 slides", "sort": 60.72},
 {"id": "own-ana205-l60-3-v1", "module": "ANA 205", "topic": "Phases of the uterine cycle", "title": "The secretory (luteal) phase", "sub": "Written notes, 5 slides", "sort": 60.73},
 {"id": "own-ana205-l60-4-v1", "module": "ANA 205", "topic": "Phases of the uterine cycle", "title": "Cervix, vagina and the cycle together", "sub": "Written notes, 5 slides", "sort": 60.74},
 {"id": "own-ana205-l70-1-v1", "module": "ANA 205", "topic": "Hormonal control, menarche and menopause", "title": "Puberty and menarche", "sub": "Written notes, 5 slides", "sort": 70.71},
 {"id": "own-ana205-l70-2-v1", "module": "ANA 205", "topic": "Hormonal control, menarche and menopause", "title": "Hormones of the reproductive years", "sub": "Written notes, 5 slides", "sort": 70.72},
 {"id": "own-ana205-l70-3-v1", "module": "ANA 205", "topic": "Hormonal control, menarche and menopause", "title": "Menopause and its consequences", "sub": "Written notes, 5 slides", "sort": 70.73},
 {"id": "own-ana205-l70-4-v1", "module": "ANA 205", "topic": "Hormonal control, menarche and menopause", "title": "Contraception and sexual response", "sub": "Written notes, 5 slides", "sort": 70.74},
 {"id": "own-ana205-l80-1-v1", "module": "ANA 205", "topic": "Clinical Level: Gametes and the cycle", "title": "Case set: infertility and gametes", "sub": "Written notes, 5 slides", "sort": 80.71},
 {"id": "own-ana205-l80-2-v1", "module": "ANA 205", "topic": "Clinical Level: Gametes and the cycle", "title": "Case set: ovarian and menstrual disorders", "sub": "Written notes, 5 slides", "sort": 80.72},
 {"id": "own-ana205-l80-3-v1", "module": "ANA 205", "topic": "Clinical Level: Gametes and the cycle", "title": "Case set: menopause and hormone problems", "sub": "Written notes, 5 slides", "sort": 80.73},
 {"id": "own-ana205-l80-4-v1", "module": "ANA 205", "topic": "Clinical Level: Gametes and the cycle", "title": "Case set: pregnancy tests, dating and early assessment", "sub": "Written notes, 5 slides", "sort": 80.74},
 {"id": "own-ana205-l90-1-v1", "module": "ANA 205", "topic": "Fertilization", "title": "Ovulation, pick-up and sperm transport", "sub": "Written notes, 5 slides", "sort": 90.71},
 {"id": "own-ana205-l90-2-v1", "module": "ANA 205", "topic": "Fertilization", "title": "The three phases of fertilization", "sub": "Written notes, 5 slides", "sort": 90.72},
 {"id": "own-ana205-l90-3-v1", "module": "ANA 205", "topic": "Fertilization", "title": "Results of fertilization and the zygote", "sub": "Written notes, 5 slides", "sort": 90.73},
 {"id": "own-ana205-l90-4-v1", "module": "ANA 205", "topic": "Fertilization", "title": "Contraception targets, IVF and emergency situations", "sub": "Written notes, 5 slides", "sort": 90.74},
 {"id": "own-ana205-l100-1-v1", "module": "ANA 205", "topic": "Cleavage and the morula", "title": "Cleavage: the first divisions", "sub": "Written notes, 5 slides", "sort": 100.71},
 {"id": "own-ana205-l100-2-v1", "module": "ANA 205", "topic": "Cleavage and the morula", "title": "Transport along the uterine tube", "sub": "Written notes, 5 slides", "sort": 100.72},
 {"id": "own-ana205-l100-3-v1", "module": "ANA 205", "topic": "Cleavage and the morula", "title": "Assisted reproduction and early embryo selection", "sub": "Written notes, 5 slides", "sort": 100.73},
 {"id": "own-ana205-l100-4-v1", "module": "ANA 205", "topic": "Cleavage and the morula", "title": "Chromosome errors and the fate of early embryos", "sub": "Written notes, 5 slides", "sort": 100.74},
 {"id": "own-ana205-l110-1-v1", "module": "ANA 205", "topic": "The blastocyst and week 1 clinical points", "title": "The blastocyst: formation and structure", "sub": "Written notes, 5 slides", "sort": 110.71},
 {"id": "own-ana205-l110-2-v1", "module": "ANA 205", "topic": "The blastocyst and week 1 clinical points", "title": "Stem cells, potency and ethics", "sub": "Written notes, 5 slides", "sort": 110.72},
 {"id": "own-ana205-l110-3-v1", "module": "ANA 205", "topic": "The blastocyst and week 1 clinical points", "title": "Week 1 timeline and clinical points", "sub": "Written notes, 5 slides", "sort": 110.73},
 {"id": "own-ana205-l110-4-v1", "module": "ANA 205", "topic": "The blastocyst and week 1 clinical points", "title": "Uterine milk, histotrophic nutrition and early signals", "sub": "Written notes, 5 slides", "sort": 110.74},
 {"id": "own-ana205-l120-1-v1", "module": "ANA 205", "topic": "Implantation", "title": "The blastocyst at implantation", "sub": "Written notes, 5 slides", "sort": 120.71},
 {"id": "own-ana205-l120-2-v1", "module": "ANA 205", "topic": "Implantation", "title": "Week 2 day by day", "sub": "Written notes, 5 slides", "sort": 120.72},
 {"id": "own-ana205-l120-3-v1", "module": "ANA 205", "topic": "Implantation", "title": "hCG, pregnancy tests and early pregnancy", "sub": "Written notes, 5 slides", "sort": 120.73},
 {"id": "own-ana205-l120-4-v1", "module": "ANA 205", "topic": "Implantation", "title": "Uterine and tubal abnormalities affecting implantation", "sub": "Written notes, 5 slides", "sort": 120.74},
 {"id": "own-ana205-l130-1-v1", "module": "ANA 205", "topic": "The bilaminar disc and chorionic villi", "title": "The bilaminar embryonic disc", "sub": "Written notes, 5 slides", "sort": 130.71},
 {"id": "own-ana205-l130-2-v1", "module": "ANA 205", "topic": "The bilaminar disc and chorionic villi", "title": "Chorionic villi: primary, secondary, tertiary", "sub": "Written notes, 5 slides", "sort": 130.72},
 {"id": "own-ana205-l130-3-v1", "module": "ANA 205", "topic": "The bilaminar disc and chorionic villi", "title": "Decidua, lacunae and uteroplacental circulation", "sub": "Written notes, 5 slides", "sort": 130.73},
 {"id": "own-ana205-l130-4-v1", "module": "ANA 205", "topic": "The bilaminar disc and chorionic villi", "title": "Disorders of week 2 and early detection", "sub": "Written notes, 5 slides", "sort": 130.74},
 {"id": "own-ana205-l140-1-v1", "module": "ANA 205", "topic": "Clinical embryology of implantation", "title": "Implantation failure and recurrent pregnancy loss", "sub": "Written notes, 5 slides", "sort": 140.71},
 {"id": "own-ana205-l140-2-v1", "module": "ANA 205", "topic": "Clinical embryology of implantation", "title": "Ectopic pregnancy in depth", "sub": "Written notes, 5 slides", "sort": 140.72},
 {"id": "own-ana205-l140-3-v1", "module": "ANA 205", "topic": "Clinical embryology of implantation", "title": "Gestational trophoblastic disease", "sub": "Written notes, 5 slides", "sort": 140.73},
 {"id": "own-ana205-l140-4-v1", "module": "ANA 205", "topic": "Clinical embryology of implantation", "title": "Bleeding in early pregnancy: a clinical approach", "sub": "Written notes, 5 slides", "sort": 140.74},
 {"id": "own-ana205-l150-1-v1", "module": "ANA 205", "topic": "Clinical Level: The first two weeks", "title": "Case set: fertilization, cleavage and implantation", "sub": "Written notes, 5 slides", "sort": 150.71},
 {"id": "own-ana205-l150-2-v1", "module": "ANA 205", "topic": "Clinical Level: The first two weeks", "title": "Case set: first two weeks structural questions", "sub": "Written notes, 5 slides", "sort": 150.72},
 {"id": "own-ana205-l150-3-v1", "module": "ANA 205", "topic": "Clinical Level: The first two weeks", "title": "Case set: hCG and early pregnancy results", "sub": "Written notes, 5 slides", "sort": 150.73},
 {"id": "own-ana205-l150-4-v1", "module": "ANA 205", "topic": "Clinical Level: The first two weeks", "title": "Case set: contraception and fertility awareness", "sub": "Written notes, 5 slides", "sort": 150.74},
 {"id": "own-ana205-l160-1-v1", "module": "ANA 205", "topic": "Gastrulation and the primitive streak", "title": "The primitive streak and the start of gastrulation", "sub": "Written notes, 5 slides", "sort": 160.71},
 {"id": "own-ana205-l160-2-v1", "module": "ANA 205", "topic": "Gastrulation and the primitive streak", "title": "Migration, notochord and axis patterning", "sub": "Written notes, 5 slides", "sort": 160.72},
 {"id": "own-ana205-l160-3-v1", "module": "ANA 205", "topic": "Gastrulation and the primitive streak", "title": "Fate of the germ layers", "sub": "Written notes, 5 slides", "sort": 160.73},
 {"id": "own-ana205-l160-4-v1", "module": "ANA 205", "topic": "Gastrulation and the primitive streak", "title": "Sacrococcygeal teratoma, situs and gastrulation disorders", "sub": "Written notes, 5 slides", "sort": 160.74},
 {"id": "own-ana205-l170-1-v1", "module": "ANA 205", "topic": "Germ layers and their derivatives", "title": "Ectoderm derivatives", "sub": "Written notes, 5 slides", "sort": 170.71},
 {"id": "own-ana205-l170-2-v1", "module": "ANA 205", "topic": "Germ layers and their derivatives", "title": "Mesoderm derivatives", "sub": "Written notes, 5 slides", "sort": 170.72},
 {"id": "own-ana205-l170-3-v1", "module": "ANA 205", "topic": "Germ layers and their derivatives", "title": "Endoderm derivatives and the gut tube", "sub": "Written notes, 5 slides", "sort": 170.73},
 {"id": "own-ana205-l170-4-v1", "module": "ANA 205", "topic": "Germ layers and their derivatives", "title": "Germ layer interactions and embryonic induction", "sub": "Written notes, 5 slides", "sort": 170.74},
 {"id": "own-ana205-l180-1-v1", "module": "ANA 205", "topic": "Notochord and neurulation", "title": "Neurulation: the neural plate and folds", "sub": "Written notes, 5 slides", "sort": 180.71},
 {"id": "own-ana205-l180-2-v1", "module": "ANA 205", "topic": "Notochord and neurulation", "title": "Brain vesicles and spinal cord layers", "sub": "Written notes, 5 slides", "sort": 180.72},
 {"id": "own-ana205-l180-3-v1", "module": "ANA 205", "topic": "Notochord and neurulation", "title": "Cranial nerves, ganglia and the autonomic system", "sub": "Written notes, 5 slides", "sort": 180.73},
 {"id": "own-ana205-l180-4-v1", "module": "ANA 205", "topic": "Notochord and neurulation", "title": "Cerebral hemispheres, cerebellum and neural clinical correlations", "sub": "Written notes, 5 slides", "sort": 180.74},
 {"id": "own-ana205-l190-1-v1", "module": "ANA 205", "topic": "Neural tube defects", "title": "Neural tube defects: types and causes", "sub": "Written notes, 5 slides", "sort": 190.71},
 {"id": "own-ana205-l190-2-v1", "module": "ANA 205", "topic": "Neural tube defects", "title": "Prevention and prenatal diagnosis", "sub": "Written notes, 5 slides", "sort": 190.72},
 {"id": "own-ana205-l190-3-v1", "module": "ANA 205", "topic": "Neural tube defects", "title": "Related brain and skull malformations", "sub": "Written notes, 5 slides", "sort": 190.73},
 {"id": "own-ana205-l190-4-v1", "module": "ANA 205", "topic": "Neural tube defects", "title": "Neural tube defects in clinical practice", "sub": "Written notes, 5 slides", "sort": 190.74},
 {"id": "own-ana205-l200-1-v1", "module": "ANA 205", "topic": "Divisions of the mesoderm", "title": "Mesoderm divisions: paraxial, intermediate, lateral plate", "sub": "Written notes, 5 slides", "sort": 200.71},
 {"id": "own-ana205-l200-2-v1", "module": "ANA 205", "topic": "Divisions of the mesoderm", "title": "Blood vessels and the heart tube: vasculogenesis", "sub": "Written notes, 5 slides", "sort": 200.72},
 {"id": "own-ana205-l200-3-v1", "module": "ANA 205", "topic": "Divisions of the mesoderm", "title": "Somites, myotomes and early muscles", "sub": "Written notes, 5 slides", "sort": 200.73},
 {"id": "own-ana205-l200-4-v1", "module": "ANA 205", "topic": "Divisions of the mesoderm", "title": "Mesoderm-related disorders and the urogenital ridge", "sub": "Written notes, 5 slides", "sort": 200.74},
 {"id": "own-ana205-l210-1-v1", "module": "ANA 205", "topic": "Somites and their derivatives", "title": "Somite formation and the segmentation clock", "sub": "Written notes, 5 slides", "sort": 210.71},
 {"id": "own-ana205-l210-2-v1", "module": "ANA 205", "topic": "Somites and their derivatives", "title": "Sclerotome and vertebral column development", "sub": "Written notes, 5 slides", "sort": 210.72},
 {"id": "own-ana205-l210-3-v1", "module": "ANA 205", "topic": "Somites and their derivatives", "title": "Myotome, dermatome and spinal nerve segments", "sub": "Written notes, 5 slides", "sort": 210.73},
 {"id": "own-ana205-l210-4-v1", "module": "ANA 205", "topic": "Somites and their derivatives", "title": "Clinical correlations of somite derivatives", "sub": "Written notes, 5 slides", "sort": 210.74},
 {"id": "own-ana205-l220-1-v1", "module": "ANA 205", "topic": "Folding of the embryo", "title": "Cephalocaudal folding", "sub": "Written notes, 5 slides", "sort": 220.71},
 {"id": "own-ana205-l220-2-v1", "module": "ANA 205", "topic": "Folding of the embryo", "title": "Lateral folding and the body wall", "sub": "Written notes, 5 slides", "sort": 220.72},
 {"id": "own-ana205-l220-3-v1", "module": "ANA 205", "topic": "Folding of the embryo", "title": "Physiological gut herniation and gut rotation", "sub": "Written notes, 5 slides", "sort": 220.73},
 {"id": "own-ana205-l220-4-v1", "module": "ANA 205", "topic": "Folding of the embryo", "title": "Embryonic cavities, diaphragm and septum transversum", "sub": "Written notes, 5 slides", "sort": 220.74},
 {"id": "own-ana205-l230-1-v1", "module": "ANA 205", "topic": "Timeline of weeks 3 and 4", "title": "Week 3 in detail: days 15 to 21", "sub": "Written notes, 5 slides", "sort": 230.71},
 {"id": "own-ana205-l230-2-v1", "module": "ANA 205", "topic": "Timeline of weeks 3 and 4", "title": "Week 4 in detail: days 22 to 28", "sub": "Written notes, 5 slides", "sort": 230.72},
 {"id": "own-ana205-l230-3-v1", "module": "ANA 205", "topic": "Timeline of weeks 3 and 4", "title": "Early pregnancy dating and assessment", "sub": "Written notes, 5 slides", "sort": 230.73},
 {"id": "own-ana205-l230-4-v1", "module": "ANA 205", "topic": "Timeline of weeks 3 and 4", "title": "Weeks 3 and 4 teratogenic risks and clinical correlations", "sub": "Written notes, 5 slides", "sort": 230.74},
 {"id": "own-ana205-l232-1-v1", "module": "ANA 205", "topic": "Week 4: the folded embryo and the first organs", "title": "Week 4 at a glance: size, age and landmarks", "sub": "Written notes, 5 slides", "sort": 232.71},
 {"id": "own-ana205-l232-2-v1", "module": "ANA 205", "topic": "Week 4: the folded embryo and the first organs", "title": "Folding and the shape of the embryo", "sub": "Written notes, 5 slides", "sort": 232.72},
 {"id": "own-ana205-l232-3-v1", "module": "ANA 205", "topic": "Week 4: the folded embryo and the first organs", "title": "Heart tube, blood vessels and the first circulation", "sub": "Written notes, 5 slides", "sort": 232.73},
 {"id": "own-ana205-l232-4-v1", "module": "ANA 205", "topic": "Week 4: the folded embryo and the first organs", "title": "Pharyngeal arches, ear, eye and limb buds in week 4", "sub": "Written notes, 5 slides", "sort": 232.74},
 {"id": "own-ana205-l240-1-v1", "module": "ANA 205", "topic": "Clinical Level: Weeks 3 and 4", "title": "Case set: neural tube and somite problems", "sub": "Written notes, 5 slides", "sort": 240.71},
 {"id": "own-ana205-l240-2-v1", "module": "ANA 205", "topic": "Clinical Level: Weeks 3 and 4", "title": "Case set: embryonic folding and gut defects", "sub": "Written notes, 5 slides", "sort": 240.72},
 {"id": "own-ana205-l240-3-v1", "module": "ANA 205", "topic": "Clinical Level: Weeks 3 and 4", "title": "Case set: heart tube, circulation and early organ questions", "sub": "Written notes, 5 slides", "sort": 240.73},
 {"id": "own-ana205-l240-4-v1", "module": "ANA 205", "topic": "Clinical Level: Weeks 3 and 4", "title": "Case set: dating and weeks 3 to 4 teratogen counselling", "sub": "Written notes, 5 slides", "sort": 240.74},
 {"id": "own-ana205-l241-1-v1", "module": "ANA 205", "topic": "Week 5: brain vesicles, limb buds and the growing heart", "title": "Week 5 at a glance", "sub": "Written notes, 5 slides", "sort": 241.71},
 {"id": "own-ana205-l241-2-v1", "module": "ANA 205", "topic": "Week 5: brain vesicles, limb buds and the growing heart", "title": "The brain vesicles and cranial nerves", "sub": "Written notes, 5 slides", "sort": 241.72},
 {"id": "own-ana205-l241-3-v1", "module": "ANA 205", "topic": "Week 5: brain vesicles, limb buds and the growing heart", "title": "The heart in week 5: septation begins", "sub": "Written notes, 5 slides", "sort": 241.73},
 {"id": "own-ana205-l241-4-v1", "module": "ANA 205", "topic": "Week 5: brain vesicles, limb buds and the growing heart", "title": "Kidney, gonad and diaphragm in week 5", "sub": "Written notes, 5 slides", "sort": 241.74},
 {"id": "own-ana205-l242-1-v1", "module": "ANA 205", "topic": "Week 6: face, ears, eyes and digits begin", "title": "Week 6 at a glance", "sub": "Written notes, 5 slides", "sort": 242.71},
 {"id": "own-ana205-l242-2-v1", "module": "ANA 205", "topic": "Week 6: face, ears, eyes and digits begin", "title": "Facial development and cleft anomalies", "sub": "Written notes, 5 slides", "sort": 242.72},
 {"id": "own-ana205-l242-3-v1", "module": "ANA 205", "topic": "Week 6: face, ears, eyes and digits begin", "title": "The ear and the eye", "sub": "Written notes, 5 slides", "sort": 242.73},
 {"id": "own-ana205-l242-4-v1", "module": "ANA 205", "topic": "Week 6: face, ears, eyes and digits begin", "title": "Limbs: digital rays and early patterning", "sub": "Written notes, 5 slides", "sort": 242.74},
 {"id": "own-ana205-l243-1-v1", "module": "ANA 205", "topic": "Week 7: limbs, gut herniation and the septa", "title": "Week 7 at a glance", "sub": "Written notes, 5 slides", "sort": 243.71},
 {"id": "own-ana205-l243-2-v1", "module": "ANA 205", "topic": "Week 7: limbs, gut herniation and the septa", "title": "Gut rotation, herniation and defects", "sub": "Written notes, 5 slides", "sort": 243.72},
 {"id": "own-ana205-l243-3-v1", "module": "ANA 205", "topic": "Week 7: limbs, gut herniation and the septa", "title": "Sexual differentiation begins", "sub": "Written notes, 5 slides", "sort": 243.73},
 {"id": "own-ana205-l243-4-v1", "module": "ANA 205", "topic": "Week 7: limbs, gut herniation and the septa", "title": "Heart, vessels and the septa by week 7", "sub": "Written notes, 5 slides", "sort": 243.74},
 {"id": "own-ana205-l244-1-v1", "module": "ANA 205", "topic": "Week 8: the end of the embryonic period", "title": "Week 8: the last week of the embryonic period", "sub": "Written notes, 5 slides", "sort": 244.71},
 {"id": "own-ana205-l244-2-v1", "module": "ANA 205", "topic": "Week 8: the end of the embryonic period", "title": "Skeleton and muscle: ossification and the vertebral column", "sub": "Written notes, 5 slides", "sort": 244.72},
 {"id": "own-ana205-l244-3-v1", "module": "ANA 205", "topic": "Week 8: the end of the embryonic period", "title": "Respiratory and digestive systems by week 8", "sub": "Written notes, 5 slides", "sort": 244.73},
 {"id": "own-ana205-l244-4-v1", "module": "ANA 205", "topic": "Week 8: the end of the embryonic period", "title": "Urogenital system and the end of organogenesis", "sub": "Written notes, 5 slides", "sort": 244.74},
 {"id": "own-ana205-l245-1-v1", "module": "ANA 205", "topic": "Clinical Level: Weeks 5 to 8", "title": "Case set: brain, cranial nerves and neural crest", "sub": "Written notes, 5 slides", "sort": 245.71},
 {"id": "own-ana205-l245-2-v1", "module": "ANA 205", "topic": "Clinical Level: Weeks 5 to 8", "title": "Case set: heart and great vessels", "sub": "Written notes, 5 slides", "sort": 245.72},
 {"id": "own-ana205-l245-3-v1", "module": "ANA 205", "topic": "Clinical Level: Weeks 5 to 8", "title": "Case set: face, ear, eye and limb", "sub": "Written notes, 5 slides", "sort": 245.73},
 {"id": "own-ana205-l245-4-v1", "module": "ANA 205", "topic": "Clinical Level: Weeks 5 to 8", "title": "Case set: gut, kidney, gonad and diaphragm", "sub": "Written notes, 5 slides", "sort": 245.74},
 {"id": "own-ana205-l250-1-v1", "module": "ANA 205", "topic": "The fetal period by trimester", "title": "The fetal period overview and growth", "sub": "Written notes, 5 slides", "sort": 250.71},
 {"id": "own-ana205-l250-2-v1", "module": "ANA 205", "topic": "The fetal period by trimester", "title": "First trimester (weeks 9 to 13) highlights", "sub": "Written notes, 5 slides", "sort": 250.72},
 {"id": "own-ana205-l250-3-v1", "module": "ANA 205", "topic": "The fetal period by trimester", "title": "Second trimester (weeks 14 to 27) highlights", "sub": "Written notes, 5 slides", "sort": 250.73},
 {"id": "own-ana205-l250-4-v1", "module": "ANA 205", "topic": "The fetal period by trimester", "title": "Third trimester (weeks 28 to birth) and birth readiness", "sub": "Written notes, 5 slides", "sort": 250.74},
 {"id": "own-ana205-l251-1-v1", "module": "ANA 205", "topic": "Weeks 9 to 12: the early fetus", "title": "The fetal period: what changes after week 8", "sub": "Written notes, 5 slides", "sort": 251.71},
 {"id": "own-ana205-l251-2-v1", "module": "ANA 205", "topic": "Weeks 9 to 12: the early fetus", "title": "Weeks 9 to 12: face, limbs and sex", "sub": "Written notes, 5 slides", "sort": 251.72},
 {"id": "own-ana205-l251-3-v1", "module": "ANA 205", "topic": "Weeks 9 to 12: the early fetus", "title": "Second-trimester screening and the anomaly scan", "sub": "Written notes, 5 slides", "sort": 251.73},
 {"id": "own-ana205-l251-4-v1", "module": "ANA 205", "topic": "Weeks 9 to 12: the early fetus", "title": "Fetal physiology in the late first trimester", "sub": "Written notes, 5 slides", "sort": 251.74},
 {"id": "own-ana205-l252-1-v1", "module": "ANA 205", "topic": "Weeks 13 to 16: growth and the second trimester begins", "title": "Weeks 13 to 16: rapid growth and the skeleton", "sub": "Written notes, 5 slides", "sort": 252.71},
 {"id": "own-ana205-l252-2-v1", "module": "ANA 205", "topic": "Weeks 13 to 16: growth and the second trimester begins", "title": "Endocrine, kidney and blood in the second trimester", "sub": "Written notes, 5 slides", "sort": 252.72},
 {"id": "own-ana205-l252-3-v1", "module": "ANA 205", "topic": "Weeks 13 to 16: growth and the second trimester begins", "title": "Lung, gut and brain progress in weeks 13 to 16", "sub": "Written notes, 5 slides", "sort": 252.73},
 {"id": "own-ana205-l252-4-v1", "module": "ANA 205", "topic": "Weeks 13 to 16: growth and the second trimester begins", "title": "Teratogens and fetal injury in the second trimester", "sub": "Written notes, 5 slides", "sort": 252.74},
 {"id": "own-ana205-l253-1-v1", "module": "ANA 205", "topic": "Weeks 17 to 20: quickening and the skin", "title": "Weeks 17 to 20: quickening and vernix", "sub": "Written notes, 5 slides", "sort": 253.71},
 {"id": "own-ana205-l253-2-v1", "module": "ANA 205", "topic": "Weeks 17 to 20: quickening and the skin", "title": "Skin, hair, nails and teeth", "sub": "Written notes, 5 slides", "sort": 253.72},
 {"id": "own-ana205-l253-3-v1", "module": "ANA 205", "topic": "Weeks 17 to 20: quickening and the skin", "title": "The nervous system at mid-gestation", "sub": "Written notes, 5 slides", "sort": 253.73},
 {"id": "own-ana205-l253-4-v1", "module": "ANA 205", "topic": "Weeks 17 to 20: quickening and the skin", "title": "Fetal movements, reflexes and monitoring", "sub": "Written notes, 5 slides", "sort": 253.74},
 {"id": "own-ana205-l254-1-v1", "module": "ANA 205", "topic": "Weeks 21 to 25: viability and surfactant", "title": "Weeks 21 to 25: viability", "sub": "Written notes, 5 slides", "sort": 254.71},
 {"id": "own-ana205-l254-2-v1", "module": "ANA 205", "topic": "Weeks 21 to 25: viability and surfactant", "title": "Surfactant and respiratory distress syndrome", "sub": "Written notes, 5 slides", "sort": 254.72},
 {"id": "own-ana205-l254-3-v1", "module": "ANA 205", "topic": "Weeks 21 to 25: viability and surfactant", "title": "Neonatal circulation: transition at birth", "sub": "Written notes, 5 slides", "sort": 254.73},
 {"id": "own-ana205-l254-4-v1", "module": "ANA 205", "topic": "Weeks 21 to 25: viability and surfactant", "title": "Neonatal assessment and common problems", "sub": "Written notes, 5 slides", "sort": 254.74},
 {"id": "own-ana205-l255-1-v1", "module": "ANA 205", "topic": "Weeks 26 to 29: the senses and the lung", "title": "Weeks 26 to 29: the senses", "sub": "Written notes, 5 slides", "sort": 255.71},
 {"id": "own-ana205-l255-2-v1", "module": "ANA 205", "topic": "Weeks 26 to 29: the senses and the lung", "title": "Lung maturation and the neonatal airway", "sub": "Written notes, 5 slides", "sort": 255.72},
 {"id": "own-ana205-l255-3-v1", "module": "ANA 205", "topic": "Weeks 26 to 29: the senses and the lung", "title": "Weeks 26 to 29: brain and metabolism", "sub": "Written notes, 5 slides", "sort": 255.73},
 {"id": "own-ana205-l255-4-v1", "module": "ANA 205", "topic": "Weeks 26 to 29: the senses and the lung", "title": "Presentation, lie and the late-pregnancy uterus", "sub": "Written notes, 5 slides", "sort": 255.74},
 {"id": "own-ana205-l256-1-v1", "module": "ANA 205", "topic": "Weeks 30 to 38: term, birth and the newborn", "title": "Weeks 30 to 38: finishing touches", "sub": "Written notes, 5 slides", "sort": 256.71},
 {"id": "own-ana205-l256-2-v1", "module": "ANA 205", "topic": "Weeks 30 to 38: term, birth and the newborn", "title": "Parturition: hormones and the stages of labour", "sub": "Written notes, 5 slides", "sort": 256.72},
 {"id": "own-ana205-l256-3-v1", "module": "ANA 205", "topic": "Weeks 30 to 38: term, birth and the newborn", "title": "Obstetric complications and the third stage", "sub": "Written notes, 5 slides", "sort": 256.73},
 {"id": "own-ana205-l256-4-v1", "module": "ANA 205", "topic": "Weeks 30 to 38: term, birth and the newborn", "title": "The newborn: first days and congenital anomaly summary", "sub": "Written notes, 5 slides", "sort": 256.74},
 {"id": "own-ana205-l257-1-v1", "module": "ANA 205", "topic": "Clinical Level: The fetal period", "title": "Case set: dating, growth and the anomaly scan", "sub": "Written notes, 5 slides", "sort": 257.71},
 {"id": "own-ana205-l257-2-v1", "module": "ANA 205", "topic": "Clinical Level: The fetal period", "title": "Case set: lung, surfactant and prematurity", "sub": "Written notes, 5 slides", "sort": 257.72},
 {"id": "own-ana205-l257-3-v1", "module": "ANA 205", "topic": "Clinical Level: The fetal period", "title": "Case set: labour, birth and the third stage", "sub": "Written notes, 5 slides", "sort": 257.73},
 {"id": "own-ana205-l257-4-v1", "module": "ANA 205", "topic": "Clinical Level: The fetal period", "title": "Case set: the newborn and congenital problems", "sub": "Written notes, 5 slides", "sort": 257.74},
 {"id": "own-ana205-l260-1-v1", "module": "ANA 205", "topic": "Fetal membranes", "title": "Amnion and amniotic fluid", "sub": "Written notes, 5 slides", "sort": 260.71},
 {"id": "own-ana205-l260-2-v1", "module": "ANA 205", "topic": "Fetal membranes", "title": "Yolk sac, allantois and chorion", "sub": "Written notes, 5 slides", "sort": 260.72},
 {"id": "own-ana205-l260-3-v1", "module": "ANA 205", "topic": "Fetal membranes", "title": "Umbilical cord anatomy and abnormalities", "sub": "Written notes, 5 slides", "sort": 260.73},
 {"id": "own-ana205-l260-4-v1", "module": "ANA 205", "topic": "Fetal membranes", "title": "Membrane disorders, PPROM and preterm labour", "sub": "Written notes, 5 slides", "sort": 260.74},
 {"id": "own-ana205-l270-1-v1", "module": "ANA 205", "topic": "The placenta: structure and function", "title": "Placental formation and growth", "sub": "Written notes, 5 slides", "sort": 270.71},
 {"id": "own-ana205-l270-2-v1", "module": "ANA 205", "topic": "The placenta: structure and function", "title": "Placental transfer and the barrier", "sub": "Written notes, 5 slides", "sort": 270.72},
 {"id": "own-ana205-l270-3-v1", "module": "ANA 205", "topic": "The placenta: structure and function", "title": "Placental hormones", "sub": "Written notes, 5 slides", "sort": 270.73},
 {"id": "own-ana205-l270-4-v1", "module": "ANA 205", "topic": "The placenta: structure and function", "title": "Placental pathology and clinical correlation", "sub": "Written notes, 5 slides", "sort": 270.74},
 {"id": "own-ana205-l280-1-v1", "module": "ANA 205", "topic": "Placental abnormalities", "title": "Normal placental structure revisited", "sub": "Written notes, 5 slides", "sort": 280.71},
 {"id": "own-ana205-l280-2-v1", "module": "ANA 205", "topic": "Placental abnormalities", "title": "Placenta praevia and abruption", "sub": "Written notes, 5 slides", "sort": 280.72},
 {"id": "own-ana205-l280-3-v1", "module": "ANA 205", "topic": "Placental abnormalities", "title": "Placenta accreta spectrum and other abnormalities", "sub": "Written notes, 5 slides", "sort": 280.73},
 {"id": "own-ana205-l280-4-v1", "module": "ANA 205", "topic": "Placental abnormalities", "title": "Amniotic fluid, cord and membrane disorders", "sub": "Written notes, 5 slides", "sort": 280.74},
 {"id": "own-ana205-l290-1-v1", "module": "ANA 205", "topic": "Umbilical cord and fetal circulation", "title": "Fetal circulation before birth", "sub": "Written notes, 5 slides", "sort": 290.71},
 {"id": "own-ana205-l290-2-v1", "module": "ANA 205", "topic": "Umbilical cord and fetal circulation", "title": "Changes at birth", "sub": "Written notes, 5 slides", "sort": 290.72},
 {"id": "own-ana205-l290-3-v1", "module": "ANA 205", "topic": "Umbilical cord and fetal circulation", "title": "Congenital heart defects from circulatory remnants", "sub": "Written notes, 5 slides", "sort": 290.73},
 {"id": "own-ana205-l290-4-v1", "module": "ANA 205", "topic": "Umbilical cord and fetal circulation", "title": "Fetal blood, haemoglobin and haemolytic disease", "sub": "Written notes, 5 slides", "sort": 290.74},
 {"id": "own-ana205-l300-1-v1", "module": "ANA 205", "topic": "Twinning", "title": "Zygosity and the types of twins", "sub": "Written notes, 5 slides", "sort": 300.71},
 {"id": "own-ana205-l300-2-v1", "module": "ANA 205", "topic": "Twinning", "title": "Complications of monochorionic twins", "sub": "Written notes, 5 slides", "sort": 300.72},
 {"id": "own-ana205-l300-3-v1", "module": "ANA 205", "topic": "Twinning", "title": "Conjoined twins, vanishing twin and chimerism", "sub": "Written notes, 5 slides", "sort": 300.73},
 {"id": "own-ana205-l300-4-v1", "module": "ANA 205", "topic": "Twinning", "title": "Higher multiples, selective reduction and ethics", "sub": "Written notes, 5 slides", "sort": 300.74},
 {"id": "own-ana205-l310-1-v1", "module": "ANA 205", "topic": "Clinical Level: Membranes and placenta", "title": "Case set: antepartum haemorrhage and placenta", "sub": "Written notes, 5 slides", "sort": 310.71},
 {"id": "own-ana205-l310-2-v1", "module": "ANA 205", "topic": "Clinical Level: Membranes and placenta", "title": "Case set: twins and multiples", "sub": "Written notes, 5 slides", "sort": 310.72},
 {"id": "own-ana205-l310-3-v1", "module": "ANA 205", "topic": "Clinical Level: Membranes and placenta", "title": "Case set: amniotic fluid, cord and membranes", "sub": "Written notes, 5 slides", "sort": 310.73},
 {"id": "own-ana205-l310-4-v1", "module": "ANA 205", "topic": "Clinical Level: Membranes and placenta", "title": "Case set: fetal circulation and newborn transition", "sub": "Written notes, 5 slides", "sort": 310.74},
 {"id": "own-ana205-l320-1-v1", "module": "ANA 205", "topic": "Development of the limbs", "title": "Limb bud formation and the signalling centres", "sub": "Written notes, 5 slides", "sort": 320.71},
 {"id": "own-ana205-l320-2-v1", "module": "ANA 205", "topic": "Development of the limbs", "title": "Limb rotation, digits and ossification", "sub": "Written notes, 5 slides", "sort": 320.72},
 {"id": "own-ana205-l320-3-v1", "module": "ANA 205", "topic": "Development of the limbs", "title": "Limb malformations", "sub": "Written notes, 5 slides", "sort": 320.73},
 {"id": "own-ana205-l320-4-v1", "module": "ANA 205", "topic": "Development of the limbs", "title": "Limb nerves, muscles and clinical anatomy", "sub": "Written notes, 5 slides", "sort": 320.74},
 {"id": "own-ana205-l330-1-v1", "module": "ANA 205", "topic": "Teratology: principles and drugs", "title": "Principles of teratology", "sub": "Written notes, 5 slides", "sort": 330.71},
 {"id": "own-ana205-l330-2-v1", "module": "ANA 205", "topic": "Teratology: principles and drugs", "title": "Critical periods and organ susceptibility", "sub": "Written notes, 5 slides", "sort": 330.72},
 {"id": "own-ana205-l330-3-v1", "module": "ANA 205", "topic": "Teratology: principles and drugs", "title": "Drugs and chemicals in pregnancy", "sub": "Written notes, 5 slides", "sort": 330.73},
 {"id": "own-ana205-l330-4-v1", "module": "ANA 205", "topic": "Teratology: principles and drugs", "title": "Maternal disease, radiation and environment", "sub": "Written notes, 5 slides", "sort": 330.74},
 {"id": "own-ana205-l340-1-v1", "module": "ANA 205", "topic": "Teratogenic infections and TORCH", "title": "TORCH infections: the group", "sub": "Written notes, 5 slides", "sort": 340.71},
 {"id": "own-ana205-l340-2-v1", "module": "ANA 205", "topic": "Teratogenic infections and TORCH", "title": "Rubella and cytomegalovirus", "sub": "Written notes, 5 slides", "sort": 340.72},
 {"id": "own-ana205-l340-3-v1", "module": "ANA 205", "topic": "Teratogenic infections and TORCH", "title": "Toxoplasmosis, syphilis, herpes, varicella and others", "sub": "Written notes, 5 slides", "sort": 340.73},
 {"id": "own-ana205-l340-4-v1", "module": "ANA 205", "topic": "Teratogenic infections and TORCH", "title": "Non-infectious teratogens and fetal alcohol syndrome", "sub": "Written notes, 5 slides", "sort": 340.74},
 {"id": "own-ana205-l350-1-v1", "module": "ANA 205", "topic": "Developmental anomalies and clinical syndromes", "title": "Chromosomal syndromes", "sub": "Written notes, 5 slides", "sort": 350.71},
 {"id": "own-ana205-l350-2-v1", "module": "ANA 205", "topic": "Developmental anomalies and clinical syndromes", "title": "Single-gene and skeletal syndromes", "sub": "Written notes, 5 slides", "sort": 350.72},
 {"id": "own-ana205-l350-3-v1", "module": "ANA 205", "topic": "Developmental anomalies and clinical syndromes", "title": "Craniofacial, palate and pharyngeal arch anomalies", "sub": "Written notes, 5 slides", "sort": 350.73},
 {"id": "own-ana205-l350-4-v1", "module": "ANA 205", "topic": "Developmental anomalies and clinical syndromes", "title": "Abdominal wall, urogenital and other common anomalies", "sub": "Written notes, 5 slides", "sort": 350.74},
 {"id": "own-ana205-l360-1-v1", "module": "ANA 205", "topic": "Clinical Level: Teratology and syndromes", "title": "Case set: teratogens and drug counselling", "sub": "Written notes, 5 slides", "sort": 360.71},
 {"id": "own-ana205-l360-2-v1", "module": "ANA 205", "topic": "Clinical Level: Teratology and syndromes", "title": "Case set: congenital infection", "sub": "Written notes, 5 slides", "sort": 360.72},
 {"id": "own-ana205-l360-3-v1", "module": "ANA 205", "topic": "Clinical Level: Teratology and syndromes", "title": "Case set: genetic counselling and prenatal diagnosis", "sub": "Written notes, 5 slides", "sort": 360.73},
 {"id": "own-ana205-l360-4-v1", "module": "ANA 205", "topic": "Clinical Level: Teratology and syndromes", "title": "Case set: syndromes and defects in the newborn examination", "sub": "Written notes, 5 slides", "sort": 360.74},
 {"id": "own-ana205-l365-1-v1", "module": "ANA 205", "topic": "Prenatal diagnosis and screening", "title": "Ultrasound in pregnancy", "sub": "Written notes, 5 slides", "sort": 365.71},
 {"id": "own-ana205-l365-2-v1", "module": "ANA 205", "topic": "Prenatal diagnosis and screening", "title": "Invasive diagnostic tests", "sub": "Written notes, 5 slides", "sort": 365.72},
 {"id": "own-ana205-l365-3-v1", "module": "ANA 205", "topic": "Prenatal diagnosis and screening", "title": "Maternal blood screening", "sub": "Written notes, 5 slides", "sort": 365.73},
 {"id": "own-ana205-l370-1-v1", "module": "ANA 205", "topic": "Fertility, assisted reproduction and contraception", "title": "Causes of infertility", "sub": "Written notes, 5 slides", "sort": 370.71},
 {"id": "own-ana205-l370-2-v1", "module": "ANA 205", "topic": "Fertility, assisted reproduction and contraception", "title": "IVF, ICSI and related techniques", "sub": "Written notes, 5 slides", "sort": 370.72},
 {"id": "own-ana205-l370-3-v1", "module": "ANA 205", "topic": "Fertility, assisted reproduction and contraception", "title": "Contraception", "sub": "Written notes, 5 slides", "sort": 370.73},
 {"id": "own-bch205-l12-1-v2", "module": "BCH 205", "topic": "Stereochemistry and optical activity of amino acids", "title": "The alpha carbon and chirality", "sub": "Written notes, 5 slides", "sort": 1.96},
 {"id": "own-bch205-l12-2-v2", "module": "BCH 205", "topic": "Stereochemistry and optical activity of amino acids", "title": "D and L configuration", "sub": "Written notes, 5 slides", "sort": 1.97},
 {"id": "own-bch205-l12-3-v2", "module": "BCH 205", "topic": "Stereochemistry and optical activity of amino acids", "title": "Optical activity and its measurement", "sub": "Written notes, 5 slides", "sort": 1.98},
 {"id": "own-bch205-l22-1-v2", "module": "BCH 205", "topic": "Aliphatic and branched-chain amino acids", "title": "Glycine and alanine: the smallest side chains", "sub": "Written notes, 5 slides", "sort": 2.96},
 {"id": "own-bch205-l22-2-v2", "module": "BCH 205", "topic": "Aliphatic and branched-chain amino acids", "title": "Valine, leucine and isoleucine", "sub": "Written notes, 5 slides", "sort": 2.97},
 {"id": "own-bch205-l22-3-v2", "module": "BCH 205", "topic": "Aliphatic and branched-chain amino acids", "title": "Proline: the imino acid", "sub": "Written notes, 5 slides", "sort": 2.98},
 {"id": "own-bch205-l24-1-v2", "module": "BCH 205", "topic": "Aromatic and sulphur-containing amino acids", "title": "Phenylalanine and tyrosine", "sub": "Written notes, 5 slides", "sort": 3.16},
 {"id": "own-bch205-l24-2-v2", "module": "BCH 205", "topic": "Aromatic and sulphur-containing amino acids", "title": "Tryptophan", "sub": "Written notes, 5 slides", "sort": 3.17},
 {"id": "own-bch205-l24-3-v2", "module": "BCH 205", "topic": "Aromatic and sulphur-containing amino acids", "title": "Cysteine and methionine", "sub": "Written notes, 5 slides", "sort": 3.18},
 {"id": "own-bch205-l26-1-v2", "module": "BCH 205", "topic": "Polar and charged amino acids", "title": "Serine, threonine, asparagine and glutamine", "sub": "Written notes, 5 slides", "sort": 3.36},
 {"id": "own-bch205-l26-2-v2", "module": "BCH 205", "topic": "Polar and charged amino acids", "title": "Aspartate and glutamate: the acidic amino acids", "sub": "Written notes, 5 slides", "sort": 3.37},
 {"id": "own-bch205-l26-3-v2", "module": "BCH 205", "topic": "Polar and charged amino acids", "title": "Lysine, arginine and histidine: the basic amino acids", "sub": "Written notes, 5 slides", "sort": 3.38},
 {"id": "own-bch205-l28-1-v2", "module": "BCH 205", "topic": "Non-standard and modified amino acids", "title": "Post-translational modifications of amino acids", "sub": "Written notes, 5 slides", "sort": 3.56},
 {"id": "own-bch205-l28-2-v2", "module": "BCH 205", "topic": "Non-standard and modified amino acids", "title": "Rare amino acids and the genetic code", "sub": "Written notes, 5 slides", "sort": 3.57},
 {"id": "own-bch205-l28-3-v2", "module": "BCH 205", "topic": "Non-standard and modified amino acids", "title": "Amino acids that are not in proteins", "sub": "Written notes, 5 slides", "sort": 3.58},
 {"id": "own-bch205-l32-1-v2", "module": "BCH 205", "topic": "Chemical reactions and colour tests of amino acids", "title": "Reactions of the amino and carboxyl groups", "sub": "Written notes, 5 slides", "sort": 3.96},
 {"id": "own-bch205-l32-2-v2", "module": "BCH 205", "topic": "Chemical reactions and colour tests of amino acids", "title": "Ninhydrin and other colour tests", "sub": "Written notes, 5 slides", "sort": 3.97},
 {"id": "own-bch205-l32-3-v2", "module": "BCH 205", "topic": "Chemical reactions and colour tests of amino acids", "title": "Sanger, Edman and other labelling reagents", "sub": "Written notes, 5 slides", "sort": 3.98},
 {"id": "own-bch205-l52-1-v2", "module": "BCH 205", "topic": "Classification of proteins", "title": "Simple, conjugated and derived proteins", "sub": "Written notes, 5 slides", "sort": 5.96},
 {"id": "own-bch205-l52-2-v2", "module": "BCH 205", "topic": "Classification of proteins", "title": "Fibrous and globular proteins", "sub": "Written notes, 5 slides", "sort": 5.97},
 {"id": "own-bch205-l52-3-v2", "module": "BCH 205", "topic": "Classification of proteins", "title": "Classification by function", "sub": "Written notes, 5 slides", "sort": 5.98},
 {"id": "own-bch205-l54-1-v2", "module": "BCH 205", "topic": "Fibrous proteins: collagen, elastin and keratin", "title": "Collagen structure and synthesis", "sub": "Written notes, 5 slides", "sort": 6.16},
 {"id": "own-bch205-l54-2-v2", "module": "BCH 205", "topic": "Fibrous proteins: collagen, elastin and keratin", "title": "Disorders of collagen", "sub": "Written notes, 5 slides", "sort": 6.17},
 {"id": "own-bch205-l54-3-v2", "module": "BCH 205", "topic": "Fibrous proteins: collagen, elastin and keratin", "title": "Elastin and keratin", "sub": "Written notes, 5 slides", "sort": 6.18},
 {"id": "own-bch205-l74-1-v2", "module": "BCH 205", "topic": "Plasma proteins and clinical protein tests", "title": "Albumin and the main plasma proteins", "sub": "Written notes, 5 slides", "sort": 8.16},
 {"id": "own-bch205-l74-2-v2", "module": "BCH 205", "topic": "Plasma proteins and clinical protein tests", "title": "Serum protein electrophoresis and acute-phase proteins", "sub": "Written notes, 5 slides", "sort": 8.17},
 {"id": "own-bch205-l74-3-v2", "module": "BCH 205", "topic": "Plasma proteins and clinical protein tests", "title": "Proteinuria and bedside protein tests", "sub": "Written notes, 5 slides", "sort": 8.18},
 {"id": "own-bch205-l82-1-v2", "module": "BCH 205", "topic": "Titration curves and buffering by amino acids", "title": "The titration curve of glycine", "sub": "Written notes, 5 slides", "sort": 8.96},
 {"id": "own-bch205-l82-2-v2", "module": "BCH 205", "topic": "Titration curves and buffering by amino acids", "title": "Amino acids with ionisable side chains", "sub": "Written notes, 5 slides", "sort": 8.97},
 {"id": "own-bch205-l82-3-v2", "module": "BCH 205", "topic": "Titration curves and buffering by amino acids", "title": "Amino acids and proteins as buffers", "sub": "Written notes, 5 slides", "sort": 8.98},
 {"id": "own-bch205-l84-1-v2", "module": "BCH 205", "topic": "The peptide bond and peptide nomenclature", "title": "Formation and properties of the peptide bond", "sub": "Written notes, 5 slides", "sort": 9.16},
 {"id": "own-bch205-l84-2-v2", "module": "BCH 205", "topic": "The peptide bond and peptide nomenclature", "title": "Naming and writing peptides", "sub": "Written notes, 5 slides", "sort": 9.17},
 {"id": "own-bch205-l84-3-v2", "module": "BCH 205", "topic": "The peptide bond and peptide nomenclature", "title": "Charge and properties of peptides", "sub": "Written notes, 5 slides", "sort": 9.18},
 {"id": "own-bch205-l86-1-v2", "module": "BCH 205", "topic": "Biologically important peptides", "title": "Glutathione", "sub": "Written notes, 5 slides", "sort": 9.36},
 {"id": "own-bch205-l86-2-v2", "module": "BCH 205", "topic": "Biologically important peptides", "title": "Carnosine, anserine and other small peptides", "sub": "Written notes, 5 slides", "sort": 9.37},
 {"id": "own-bch205-l86-3-v2", "module": "BCH 205", "topic": "Biologically important peptides", "title": "Peptides in medicine and diagnosis", "sub": "Written notes, 5 slides", "sort": 9.38},
 {"id": "own-bch205-l88-1-v2", "module": "BCH 205", "topic": "Peptide hormones and neuropeptides", "title": "Pancreatic and gut peptide hormones", "sub": "Written notes, 5 slides", "sort": 9.56},
 {"id": "own-bch205-l88-2-v2", "module": "BCH 205", "topic": "Peptide hormones and neuropeptides", "title": "Hypothalamic and pituitary peptide hormones", "sub": "Written notes, 5 slides", "sort": 9.57},
 {"id": "own-bch205-l88-3-v2", "module": "BCH 205", "topic": "Peptide hormones and neuropeptides", "title": "Neuropeptides and processing of prohormones", "sub": "Written notes, 5 slides", "sort": 9.58},
 {"id": "own-bch205-l89-1-v2", "module": "BCH 205", "topic": "Peptide antibiotics, toxins and cyclic peptides", "title": "Peptide antibiotics", "sub": "Written notes, 5 slides", "sort": 9.66},
 {"id": "own-bch205-l89-2-v2", "module": "BCH 205", "topic": "Peptide antibiotics, toxins and cyclic peptides", "title": "Peptide toxins", "sub": "Written notes, 5 slides", "sort": 9.67},
 {"id": "own-bch205-l89-3-v2", "module": "BCH 205", "topic": "Peptide antibiotics, toxins and cyclic peptides", "title": "Cyclic peptides and unusual peptide bonds", "sub": "Written notes, 5 slides", "sort": 9.68},
 {"id": "own-bch205-l92-1-v2", "module": "BCH 205", "topic": "Non-essential and conditionally essential amino acids", "title": "The non-essential amino acids and their sources", "sub": "Written notes, 5 slides", "sort": 9.96},
 {"id": "own-bch205-l92-2-v2", "module": "BCH 205", "topic": "Non-essential and conditionally essential amino acids", "title": "Conditionally essential amino acids", "sub": "Written notes, 5 slides", "sort": 9.97},
 {"id": "own-bch205-l92-3-v2", "module": "BCH 205", "topic": "Non-essential and conditionally essential amino acids", "title": "Disorders of amino acid synthesis and nutrition", "sub": "Written notes, 5 slides", "sort": 9.98},
 {"id": "own-bch205-l94-1-v2", "module": "BCH 205", "topic": "Protein quality and protein-energy malnutrition", "title": "Measuring protein quality", "sub": "Written notes, 5 slides", "sort": 10.16},
 {"id": "own-bch205-l94-2-v2", "module": "BCH 205", "topic": "Protein quality and protein-energy malnutrition", "title": "Complementary proteins", "sub": "Written notes, 5 slides", "sort": 10.17},
 {"id": "own-bch205-l94-3-v2", "module": "BCH 205", "topic": "Protein quality and protein-energy malnutrition", "title": "Kwashiorkor and marasmus", "sub": "Written notes, 5 slides", "sort": 10.18},
];

/** Which lesson titles each deck topic belongs to (matched by words). */
export const OWN_KEY: Record<string, RegExp> = { "Introduction to physiology and body fluids": /^Introduction to physiology and body fluids$/i, "Homeostasis and control systems": /^(Homeostasis and control systems|Homeostasis in action: temperature, glucose, pH and pressure)$/i, "The cell membrane": /^(The cell membrane|Membrane lipids, proteins and permeability)$/i, "Cell organelles and the cytoskeleton": /^Cell organelles and the cytoskeleton$/i, "Passive transport: diffusion, osmosis and facilitated diffusion": /^Passive transport: diffusion, osmosis and facilitated diffusion$/i, "Osmosis, tonicity and intravenous fluids": /^(Osmosis, tonicity and intravenous fluids|Osmolarity, osmolality and shifts of body fluid|Cell volume regulation and ion distribution)$/i, "Active transport and the sodium pump": /^(Active transport and the sodium pump|Carrier kinetics and the major membrane transporters)$/i, "Introduction to embryology": /^(Introduction: periods, trimesters and the timeline|Prenatal periods and trimesters|Gestational age and fetal age|Week-by-week timeline of weeks 1 to 8)$/i, "Spermatogenesis": /^(Spermatogenesis|Meiosis and the germ cells|Stages of spermatogenesis)$/i, "Sertoli cells and sperm": /^(Sertoli cells and the mature sperm|Sertoli cells and the mature sperm)$/i, "Oogenesis": /^(Gametogenesis: oogenesis and chromosome errors|Stages of oogenesis|Comparing sperm and egg formation|Non-disjunction and chromosome numbers)$/i, "The ovarian cycle": /^(The ovarian cycle|Growth of an ovarian follicle|Ovulation|The corpus luteum)$/i, "Phases of the uterine cycle": /^(Phases of the uterine cycle|Phases of the uterine cycle)$/i, "Hormonal control": /^(Hormonal control, menarche and menopause|Hormonal control of the cycle|Cervix, menarche, menopause and contraception)$/i, "Fertilization": /^(Fertilization|Sperm transport and capacitation|Phases of fertilization|Results and importance of fertilization)$/i, "Cleavage and the morula": /^(Cleavage and the morula|Cleavage and the morula)$/i, "The blastocyst": /^(The blastocyst and week 1 clinical points|The blastocyst|Clinical points of week one)$/i, "Implantation": /^(Implantation|Implantation)$/i, "The bilaminar disc": /^(The bilaminar disc and chorionic villi|The bilaminar embryonic disc|Chorionic villi and uteroplacental circulation)$/i, "Implantation clinical": /^(Clinical embryology of implantation|hCG, pregnancy tests and contraception|Ectopic pregnancy, abortion and trophoblastic disease|Assisted reproduction)$/i, "Gastrulation": /^(Gastrulation and the primitive streak|The primitive streak and gastrulation)$/i, "Germ layers": /^(Germ layers and their derivatives|Derivatives of the germ layers|Clinical points of gastrulation)$/i, "Notochord and neurulation": /^(Notochord and neurulation|The notochord|Neurulation and the neural crest)$/i, "Neural tube defects": /^(Neural tube defects|Neural tube defects)$/i, "Divisions of the mesoderm": /^(Divisions of the mesoderm|Divisions of the mesoderm)$/i, "Somites and their derivatives": /^(Somites and their derivatives|Somites and their derivatives|Clinical points of somite development)$/i, "Folding of the embryo": /^(Folding of the embryo|Folding in week 4|Failures of folding and the vitelline duct)$/i, "Weeks 3 and 4": /^(Timeline of weeks 3 and 4|Week 4: the folded embryo and the first organs)$/i, "The fetal period": /^(The fetal period by trimester|Weeks \d+ to \d+: (the early fetus|growth and the second trimester begins|quickening and the skin|viability and surfactant|the senses and the lung)|Weeks 30 to 38: term, birth and the newborn|Weeks 9 to 12: the end of the first trimester|Weeks 13 to 27: the second trimester|Weeks 28 to birth: the third trimester)$/i, "Fetal membranes": /^(Fetal membranes|Amnion and amniotic fluid|Yolk sac, allantois and chorion|Clinical uses and problems)$/i, "The placenta": /^(The placenta: structure and function|Structure of the placenta|Functions and the placental barrier)$/i, "Placental abnormalities": /^(Placental abnormalities|Placental abnormalities)$/i, "Cord and circulation": /^(Umbilical cord and fetal circulation|The umbilical cord|Fetal circulation in outline)$/i, "Twinning": /^(Twinning|Twinning)$/i, "Development of the limbs": /^(Development of the limbs|Limb buds and patterning|Skeleton and rotation|Limb anomalies)$/i, "Teratology": /^(Teratology: principles and drugs|Principles and critical periods|Drugs and chemicals)$/i, "TORCH infections": /^(Teratogenic infections and TORCH|Infections and TORCH)$/i, "Anomalies and syndromes": /^(Developmental anomalies and clinical syndromes|Chromosomal syndromes|Other congenital anomalies|Prenatal diagnosis)$/i, "Introduction to histology and the four basic tissues": /^Introduction to histology and the four basic tissues$/i, "Cell theory and the cytoplasm": /^Cell theory and the cytoplasm$/i, "Cytoskeleton, centrioles, cilia and microvilli": /^Cytoskeleton, centrioles, cilia and microvilli$/i, "Ribosomes, ER and Golgi apparatus": /^Ribosomes, ER and Golgi apparatus$/i, "Mitochondria and lysosomes": /^Mitochondria and lysosomes$/i, "The cell nucleus": /^The cell nucleus$/i, "Cell inclusions and the plasma membrane": /^Cell inclusions and the plasma membrane$/i, "Connective tissue: cells, fibres and ground substance": /^Connective tissue: cells, fibres and ground substance$/i, "Connective tissue proper and adipose tissue": /^Connective tissue proper and adipose tissue$/i, "Cartilage": /^Cartilage$/i, "Bone": /^Bone$/i, "Blood and blood cells": /^Blood and blood cells$/i, "Skeletal muscle: light microscopy": /^Skeletal muscle: light microscopy$/i, "Skeletal muscle: ultrastructure and contraction": /^Skeletal muscle: ultrastructure and contraction$/i, "Cardiac muscle": /^Cardiac muscle$/i, "Smooth muscle": /^Smooth muscle$/i, "Muscle spindles, tendon organs and clinical muscle histology": /^Muscle spindles, tendon organs and clinical muscle histology$/i, "Nervous tissue: neurons and neuroglia": /^Nervous tissue: neurons and neuroglia$/i, "Nerves, ganglia and synapses": /^Nerves, ganglia and synapses$/i, "Epithelium: features and classification": /^epithelial tissue/i, "Simple epithelia": /^simple epithelia/i, "Stratified epithelia and transitional epithelium": /^stratified epithelia/i, "Glandular epithelium": /^glandular epithelium/i, "Cell junctions and surface specialisations": /^cell junctions and surface/i, "Clavicle": /clavicle/i, "Scapula": /\bscapula\b/i, "Humerus": /\bhumerus\b/i, "Bones of the forearm and hand": /bones.*(forearm|hand)|(forearm|hand).*bones/i, "Shoulder and pectoral region": /shoulder|pectoral|breast/i, "Introduction": /^(start here|human anatomy|anatomical)/i, "Brachial plexus": /brachial plexus|\bplexus\b/i, "Elbow and cubital fossa": /cubital|elbow/i, "Axilla": /\baxilla\b|axillary (fascia|sheath|nodes)/i, "Forearm, wrist and hand": /wrist|carpal|forearm muscles/i, "Femoral region": /femoral|thigh|adductor/i, "Vessels of the lower limb": /vessel|artery|arteries|vein|lymph/i, "Fundamentals: skin, fascia and bone": /skin, fascia/i, "Fundamentals: joints and muscles": /fundamentals: joints/i, "Fundamentals: nerves, vessels and lymphatics": /fundamentals: nerves/i, "Introduction to the upper limb": /^introduction to the upper limb/i, "Shoulder joints": /^shoulder joints/i, "Scapular anastomosis": /scapular anastomosis/i, "Muscles of the arm and the brachial artery": /muscles of the arm/i, "Anterior forearm muscles": /anterior forearm/i, "Posterior forearm muscles": /posterior forearm/i, "Intrinsic muscles of the hand": /intrinsic muscles/i, "Upper limb nerve injuries": /nerve injuries/i, "Arteries, veins and lymphatics of the upper limb": /veins and lymphatics of the upper limb/i, "Dermatomes, myotomes and cutaneous nerves": /dermatomes, myotomes/i, "Overview of the lower limb": /overview and landmarks/i, "Fascia lata, iliotibial tract and saphenous opening": /fascia lata|iliotibial|saphenous opening/i, "Anastomoses of the lower limb": /anastomos/i, "The hip bone and pelvis": /hip bone and bony pelvis/i, "The ilium": /^the ilium/i, "The ischium": /^the ischium/i, "The pubis": /^the pubis/i, "The femur": /^the femur/i, "The leg bones together": /leg bones together/i, "The tibia": /^the tibia in detail/i, "The fibula": /^the fibula in detail/i, "The patella": /^the patella/i, "Bones of the foot": /bones of the foot/i, "The hip joint": /^the hip joint/i, "Muscles of the anterior thigh": /anterior thigh/i, "The gluteal region: muscles": /gluteal region: muscles/i, "The gluteal region: nerves, vessels and injections": /gluteal region: nerves/i, "Muscles of the posterior thigh": /posterior thigh/i, "The knee joint: bones and cartilage": /knee joint: bones/i, "Menisci and ligaments of the knee": /menisci and ligaments/i, "The popliteal fossa": /popliteal fossa/i, "Nerves of the lower limb": /^nerves of the lower limb/i, "The lumbar plexus": /lumbar plexus/i, "The sacral plexus": /sacral plexus/i, "Anterior and lateral compartments of the leg": /anterior and lateral compartments of the leg/i, "The posterior compartment of the leg": /posterior compartment of the leg/i, "The tibiofibular joints and the ankle joint": /tibiofibular joints and the ankle/i, "The arches of the foot": /arches of the foot/i, "The sole of the foot": /sole of the foot/i, "Dermatomes and cutaneous nerves of the lower limb": /dermatomes and cutaneous nerves of the lower limb/i, "Surface and radiological anatomy of the lower limb": /surface and radiological anatomy of the lower limb/i, "The sciatic nerve and its divisions": /sacral plexus/i, "Femoral and obturator nerves": /lumbar plexus/i, "Foot drop and the fibular nerve": /anterior and lateral compartments of the leg/i, "Varicose veins and DVT": /^veins of the lower limb/i, "Hip fractures and dislocations": /^the hip joint/i, "Ankle ligaments and sprains": /tibiofibular joints and the ankle/i, "Leg compartment syndrome": /posterior compartment of the leg/i, "Gait and the lower limb in walking": /arches of the foot/i, "Knee injuries and examination": /menisci and ligaments/i, "Adductors of the thigh": /adductor canal and medial thigh/i, "Reflexes and muscle testing": /dermatomes and cutaneous nerves of the lower limb/i, "Imaging the lower limb: X-ray, CT and MRI": /surface and radiological anatomy of the lower limb/i };

/** Pages of a class textbook that cover a topic. The reader finds them by searching the book, so no page numbers are stored. */
export const BOOKS: Record<string, { id: string; name: string }[]> = {
  "ANA 201a": [
    { id: "19ONYaD6geW2actFFzTiV9GhE9rAcMD7-", name: "High-Yield Gross Anatomy (Dudek and Louis)" },
    { id: "1pZVLKcu21pph9qTYd0VSmdprw7TYOpzi", name: "Textbook of Anatomy: Upper Limb and Thorax" },
    { id: "1sh9I1BJHdGMv9B0dSc1Fm4hDUpYhj2sq", name: "Clinical Anatomy: Applied Anatomy for Students and Junior Doctors" },
  ],
  "ANA 201b": [
    { id: "19ONYaD6geW2actFFzTiV9GhE9rAcMD7-", name: "High-Yield Gross Anatomy (Dudek and Louis)" },
    { id: "1sh9I1BJHdGMv9B0dSc1Fm4hDUpYhj2sq", name: "Clinical Anatomy: Applied Anatomy for Students and Junior Doctors" },
  ],  "ANA 205": [
    { id: "1AOPTHr1HVTW22AFvQk1AVG5tqpszXuQv", name: "Langman's Medical Embryology" },
    { id: "1w2ZljR6ZhJjFyyURo9Q943P6LSndcGId", name: "The Developing Human: Clinically Oriented Embryology" },
    { id: "1Svg3PUkiZ8kvxS1G3MQt3EQAHDs-9fI-", name: "Textbook of Clinical Embryology" },
    { id: "1j8uzCmDdTfBxse-AdxtcEvc25szpSeOW", name: "BRS Embryology" },
    { id: "1klxh5kvWpuN8hQpzlSJ_VSmGGFmz5pQH", name: "Embryology at a Glance" },
    { id: "1W4CR345jP1o3XAbF2njxRhb-gv9PLWDR", name: "Inderbir Singh: Human Embryology (part 1)" },
    { id: "1q__EJoWB6KA-cYhO_IAeoM33-zIoIaBE", name: "Inderbir Singh: Human Embryology (part 2)" },
    { id: "1A-3jf7-yj9HPrFHbHEaM5-JklyMHuVpa", name: "Concise Clinical Embryology (Torchia and Persaud)" },
  ],
  "ANA 203": [
    { id: "1Nf67k7kYD8FsOGJmxbjejynb7LzrdVCa", name: "Inderbir Singh: Histology" },
  ],
};
/** Books whose pages for these topics are found by searching the text (page numbers not yet verified). */
export const BOOK_SEARCH: Record<string, string[]> = {
  "19ONYaD6geW2actFFzTiV9GhE9rAcMD7-": ["Shoulder and pectoral region", "Shoulder joints", "Axilla", "Brachial plexus", "Elbow and cubital fossa", "Forearm, wrist and hand", "Upper limb nerve injuries", "Arteries, veins and lymphatics of the upper limb", "The hip joint", "The gluteal region: muscles", "Femoral region", "Vessels of the lower limb", "Nerves of the lower limb", "The lumbar plexus", "The knee joint: bones and cartilage", "The popliteal fossa", "The tibiofibular joints and the ankle joint"],
};
/** Slides that were never openable and are removed everywhere. */
export const DEAD_TITLE = /^human anatomy:?\s*(an\s+)?introduction/i;
/** Verified PDF page ranges (first, last) per book id and topic, read from the book's own text. */
export const BOOK_PAGES: Record<string, Record<string, [number, number]>> = {
  /* Inderbir Singh, Histology: page numbers are PDF pages, taken from the book's own contents list and checked against the chapter-opening pages. */
  "1Nf67k7kYD8FsOGJmxbjejynb7LzrdVCa": { "Cell theory and the cytoplasm": [40, 80], "Epithelium: features and classification": [81, 97], "Cell junctions and surface specialisations": [98, 106], "Glandular epithelium": [107, 121], "Connective tissue: cells, fibres and ground substance": [123, 141], "Connective tissue proper and adipose tissue": [142, 155], "Cartilage": [156, 169], "Bone": [170, 203], "Skeletal muscle: light microscopy": [206, 219], "Cardiac muscle": [220, 223], "Smooth muscle": [224, 232], "Nervous tissue: neurons and neuroglia": [266, 281], "Nerves, ganglia and synapses": [282, 295] },
  "1pZVLKcu21pph9qTYd0VSmdprw7TYOpzi": {
    "Introduction to the upper limb": [63, 82], "Clavicle": [87, 95], "Scapula": [96, 106], "Humerus": [107, 119],
    "Bones of the forearm and hand": [120, 138], "Shoulder and pectoral region": [152, 196], "Axilla": [197, 213],
    "Scapular anastomosis": [207, 209], "Arteries, veins and lymphatics of the upper limb": [202, 213], "Brachial plexus": [214, 227],
  },
  /* Clinical Anatomy (Ellis and Mahadevan, 14th edition): printed page + 22 = PDF page, taken from the book's contents list and checked against the page text. */
  "1sh9I1BJHdGMv9B0dSc1Fm4hDUpYhj2sq": { "Clavicle": [192, 193], "Scapula": [192, 193], "Humerus": [194, 195], "Bones of the forearm and hand": [196, 199], "Shoulder joints": [200, 204], "Shoulder and pectoral region": [200, 204], "Elbow and cubital fossa": [205, 206], "Axilla": [211, 212], "Forearm, wrist and hand": [207, 213], "Brachial plexus": [215, 218], "Arteries, veins and lymphatics of the upper limb": [214, 215], "Upper limb nerve injuries": [219, 223], "Dermatomes, myotomes and cutaneous nerves": [219, 219], "Overview of the lower limb": [239, 248], "The hip bone and pelvis": [249, 249], "The ilium": [249, 249], "The ischium": [249, 249], "The pubis": [249, 249], "The femur": [249, 253], "The patella": [254, 255], "The tibia": [256, 257], "The fibula": [258, 258], "The leg bones together": [256, 258], "Bones of the foot": [259, 259], "The hip joint": [259, 263], "The knee joint: bones and cartilage": [264, 267], "Menisci and ligaments of the knee": [264, 267], "The tibiofibular joints and the ankle joint": [268, 270], "The arches of the foot": [271, 272], "Femoral region": [273, 278], "The popliteal fossa": [279, 279], "Vessels of the lower limb": [280, 285], "Nerves of the lower limb": [286, 292], "The lumbar plexus": [286, 287], "The sacral plexus": [288, 289], "Dermatomes and cutaneous nerves of the lower limb": [293, 293], "Anterior and lateral compartments of the leg": [293, 295], "The posterior compartment of the leg": [293, 295] },
};
export const pageText = (r?: [number, number]) => (r ? (r[0] === r[1] ? `You will find this on page ${r[0]}` : `You will find this on pages ${r[0]} to ${r[1]}`) : undefined);

export const BOOK_WORDS: Record<string, string[]> = {
  "Introduction: periods, trimesters and the timeline": ["trimester", "prenatal period", "embryonic period", "gestational age"],
  "Spermatogenesis": ["spermatogenesis", "spermatogonia", "spermatocyte", "spermiogenesis"],
  "Sertoli cells and the mature sperm": ["sertoli cell", "spermatozoon", "acrosome", "capacitation"],
  "Gametogenesis: oogenesis and chromosome errors": ["oogenesis", "primary oocyte", "nondisjunction", "trisomy"],
  "The ovarian cycle": ["ovarian cycle", "graafian follicle", "corpus luteum", "ovulation"],
  "Phases of the uterine cycle": ["menstrual cycle", "proliferative phase", "secretory phase", "endometrium"],
  "Hormonal control, menarche and menopause": ["menopause", "menarche", "gonadotropin", "hypothalamic"],
  "Fertilization": ["fertilization", "acrosome reaction", "zona reaction", "polyspermy"],
  "Cleavage and the morula": ["cleavage", "morula", "blastomere", "compaction"],
  "The blastocyst and week 1 clinical points": ["blastocyst", "trophoblast", "embryoblast", "twinning"],
  "Implantation": ["implantation", "decidual reaction", "syncytiotrophoblast"],
  "The bilaminar disc and chorionic villi": ["bilaminar", "epiblast", "hypoblast", "chorionic villi", "lacunar"],
  "Clinical embryology of implantation": ["ectopic pregnancy", "hydatidiform mole", "placenta previa", "abortion"],
  "Gastrulation and the primitive streak": ["gastrulation", "primitive streak", "primitive node"],
  "Germ layers and their derivatives": ["germ layers", "ectoderm", "mesoderm", "endoderm", "neural crest"],
  "Notochord and neurulation": ["notochord", "neurulation", "neural tube", "neural plate"],
  "Neural tube defects": ["neural tube defects", "spina bifida", "anencephaly", "folic acid"],
  "Divisions of the mesoderm": ["paraxial mesoderm", "intermediate mesoderm", "lateral plate mesoderm"],
  "Somites and their derivatives": ["somites", "sclerotome", "myotome", "dermatome"],
  "Folding of the embryo": ["folding of the embryo", "cephalocaudal folding", "lateral folding"],
  "The fetal period by trimester": ["fetal period", "fetal growth", "crown-rump length"],
  "Fetal membranes": ["amnion", "chorion", "yolk sac", "allantois", "amniotic fluid"],
  "The placenta: structure and function": ["placenta", "chorion frondosum", "decidua basalis", "placental barrier"],
  "Placental abnormalities": ["placenta accreta", "placental abruption", "placenta previa"],
  "Umbilical cord and fetal circulation": ["umbilical cord", "ductus venosus", "foramen ovale", "fetal circulation"],
  "Twinning": ["twins", "monozygotic", "dizygotic", "conjoined"],
  "Development of the limbs": ["limb buds", "apical ectodermal ridge", "limb development", "syndactyly"],
  "Teratology: principles and drugs": ["teratology", "teratogen", "thalidomide", "critical period"],
  "Teratogenic infections and TORCH": ["rubella", "cytomegalovirus", "toxoplasmosis", "zika"],
  "Developmental anomalies and clinical syndromes": ["congenital anomalies", "down syndrome", "turner syndrome", "klinefelter"],
  "Timeline of weeks 3 and 4": ["third week", "fourth week", "week 3", "week 4"],
  "Cell theory and the cytoplasm": ["cytoplasm", "cell"],
  "Epithelium: features and classification": ["epithelium", "epithelia"],
  "Cell junctions and surface specialisations": ["basement membrane", "microvilli", "cilia"],
  "Glandular epithelium": ["glands", "exocrine"],
  "Connective tissue: cells, fibres and ground substance": ["connective tissue", "collagen"],
  "Connective tissue proper and adipose tissue": ["adipose", "connective tissue"],
  "Cartilage": ["cartilage"],
  "Bone": ["bone", "osteoblast"],
  "Skeletal muscle: light microscopy": ["skeletal muscle"],
  "Cardiac muscle": ["cardiac muscle"],
  "Smooth muscle": ["smooth muscle"],
  "Nervous tissue: neurons and neuroglia": ["neuron", "neuroglia"],
  "Nerves, ganglia and synapses": ["peripheral nerves", "ganglia"],
  "Introduction": ["anatomical position", "anatomical planes", "terminology", "median plane"], "Clavicle": ["clavicle", "collar bone"], "Scapula": ["scapula"], "Humerus": ["humerus"],
  "Bones of the forearm and hand": ["radius", "ulna", "bones of the forearm", "metacarpal"], "Shoulder and pectoral region": ["pectoral region", "pectoralis", "rotator cuff", "shoulder"],
  "Brachial plexus": ["brachial plexus"], "Elbow and cubital fossa": ["cubital fossa", "elbow"], "Axilla": ["axilla", "axillary"],
  "Forearm, wrist and hand": ["carpal tunnel", "forearm", "wrist", "flexor retinaculum"],
  "Fundamentals: skin, fascia and bone": ["skin and fascia", "fascia", "classification of bones"], "Fundamentals: joints and muscles": ["classification of joints", "synovial joints", "skeletal muscle"], "Fundamentals: nerves, vessels and lymphatics": ["nervous system", "lymphatic", "blood vessels"],
  "Introduction to the upper limb": ["upper limb", "pectoral girdle"], "Shoulder joints": ["glenohumeral", "shoulder joint", "acromioclavicular", "sternoclavicular"],
  "Scapular anastomosis": ["scapular anastomosis", "suprascapular artery"], "Muscles of the arm and the brachial artery": ["brachial artery", "biceps brachii", "triceps brachii"],
  "Anterior forearm muscles": ["anterior compartment of the forearm", "flexor digitorum", "pronator teres"], "Posterior forearm muscles": ["posterior compartment of the forearm", "extensor digitorum", "supinator"],
  "Intrinsic muscles of the hand": ["thenar", "hypothenar", "lumbrical", "interossei"], "Upper limb nerve injuries": ["nerve injuries", "radial nerve", "ulnar nerve", "median nerve"],
  "Arteries, veins and lymphatics of the upper limb": ["axillary artery", "cephalic vein", "basilic vein", "lymphatic"], "Dermatomes, myotomes and cutaneous nerves": ["dermatome", "myotome", "cutaneous nerve"],
 "Overview of the lower limb": ["lower limb", "bones of the lower limb", "surface anatomy"], "The hip bone and pelvis": ["hip bone", "bony pelvis", "acetabulum"], "The ilium": ["ilium", "iliac crest"], "The ischium": ["ischium", "ischial tuberosity"], "The pubis": ["pubis", "pubic symphysis"], "The femur": ["femur", "neck of the femur", "greater trochanter"], "The leg bones together": ["tibia", "fibula", "patella"], "The tibia": ["tibia", "tibial plateau"], "The fibula": ["fibula", "lateral malleolus"], "The patella": ["patella", "patellar"], "Bones of the foot": ["tarsal bones", "calcaneus", "talus", "metatarsal"],
  "The hip joint": ["hip joint", "acetabulum", "femoral head"], "Muscles of the anterior thigh": ["quadriceps", "sartorius", "iliopsoas"], "The gluteal region: muscles": ["gluteal region", "gluteus maximus", "gluteus medius"], "The gluteal region: nerves, vessels and injections": ["superior gluteal nerve", "sciatic nerve", "intramuscular injection"], "Muscles of the posterior thigh": ["hamstring", "biceps femoris", "semitendinosus"], "The knee joint: bones and cartilage": ["knee joint", "patellofemoral", "menisci"], "Menisci and ligaments of the knee": ["cruciate ligament", "collateral ligament", "meniscus"], "The popliteal fossa": ["popliteal fossa", "popliteal artery"],
  "Nerves of the lower limb": ["femoral nerve", "sciatic nerve", "common peroneal nerve"], "The lumbar plexus": ["lumbar plexus", "obturator nerve"], "The sacral plexus": ["sacral plexus", "sciatic nerve"], "Anterior and lateral compartments of the leg": ["anterior compartment of the leg", "tibialis anterior", "peroneal"], "The posterior compartment of the leg": ["gastrocnemius", "soleus", "calcaneal tendon"], "The tibiofibular joints and the ankle joint": ["ankle joint", "tibiofibular", "deltoid ligament"], "The arches of the foot": ["arches of the foot", "plantar aponeurosis", "flat foot"], "The sole of the foot": ["sole of the foot", "plantar nerve"], "Dermatomes and cutaneous nerves of the lower limb": ["dermatome", "cutaneous nerve", "saphenous nerve"], "Surface and radiological anatomy of the lower limb": ["surface anatomy", "radiograph", "femoral pulse"],
  "Femoral region": ["femoral triangle", "femoral sheath", "femoral canal", "adductor canal"], "Vessels of the lower limb": ["femoral artery", "great saphenous vein", "inguinal lymph nodes"], "Fascia lata, iliotibial tract and saphenous opening": ["fascia lata", "iliotibial tract", "saphenous opening"], "Anastomoses of the lower limb": ["cruciate anastomosis", "genicular anastomosis", "collateral circulation"],
};

/** ANA 203: textbook pages for each lesson, so no lesson has fewer than three slides. S = Inderbir Singh (PDF pages from its contents list), G = the general histology notes (slide numbers). */
export const HISTO_BOOKS = { S: { id: "1Nf67k7kYD8FsOGJmxbjejynb7LzrdVCa", name: "Inderbir Singh: Histology" }, G: { id: "1_LI2pFJYFduE8xvZD4UMag1t-oHTgX8K", name: "General histology notes" } } as const;
type Ex = [keyof typeof HISTO_BOOKS, string, number, number, string];
export const HISTO_EXTRACTS: Record<string, Ex[]> = {
  "Introduction to histology and the four basic tissues": [["S", "Microscopy and preparing slides", 32, 39, "microscope"], ["G", "Tissues and the four tissue classes", 1, 7, "tissues"]],
  "Cell theory and the cytoplasm": [["S", "Components of a cell and the plasma membrane", 40, 54, "cell"], ["S", "Staining of a cell and applied histology", 77, 78, "staining"]],
  "Cytoskeleton, centrioles, cilia and microvilli": [["S", "Cytoskeleton and microtubules", 63, 66, "microtubule"], ["S", "Cilia and microvilli", 72, 75, "cilia"]],
  "Ribosomes, ER and Golgi apparatus": [["S", "Endoplasmic reticulum and ribosomes", 55, 58, "ribosome"], ["S", "Golgi apparatus", 59, 61, "golgi"]],
  "Mitochondria and lysosomes": [["S", "Mitochondria", 58, 60, "mitochondria"], ["S", "Lysosomes", 61, 63, "lysosome"]],
  "The cell nucleus": [["S", "Nucleus and chromatin", 66, 69, "chromatin"], ["S", "Chromatin and the nucleolus", 69, 72, "nucleolus"]],
  "Cell inclusions and the plasma membrane": [["S", "The plasma membrane", 41, 49, "plasma membrane"], ["S", "Membrane proteins and cell adhesion molecules", 49, 54, "adhesion"]],
  "Epithelial tissue: features and classification": [["S", "General features and classification of epithelia", 81, 87, "epithelium"], ["G", "Epithelial tissue notes", 6, 10, "epithelial"]],
  "Simple epithelia": [["S", "Simple epithelium", 82, 90, "simple epithelium"], ["G", "Simple and pseudostratified epithelium", 8, 11, "simple"]],
  "Stratified epithelia and transitional epithelium": [["S", "Stratified and transitional epithelium", 91, 98, "stratified"], ["G", "Stratified epithelia notes", 11, 16, "stratified"]],
  "Glandular epithelium": [["S", "Classification of glands", 107, 113, "glands"], ["S", "Acini, development and applied histology of glands", 114, 121, "acini"]],
  "Cell junctions and surface specialisations": [["S", "Basement membrane", 98, 99, "basement membrane"], ["S", "Cell surface projections and junctions", 100, 106, "junction"]],
  "Connective tissue: cells, fibres and ground substance": [["S", "Connective tissue: general features and cells", 123, 134, "connective tissue"], ["S", "Fibres and ground substance", 135, 141, "collagen"], ["G", "Connective tissue notes", 18, 23, "connective"]],
  "Connective tissue proper and adipose tissue": [["S", "Different forms of connective tissue", 142, 148, "adipose"], ["S", "Functions, special connective tissue and applied histology", 149, 155, "connective"], ["G", "Fibrous connective tissue notes", 24, 32, "areolar"]],
  "Cartilage": [["S", "Cartilage: structure and types", 156, 165, "cartilage"], ["S", "Cartilage: applied histology", 166, 169, "cartilage"], ["G", "Cartilage notes", 34, 37, "cartilage"]],
  "Bone": [["S", "Bone: composition and structure", 170, 188, "bone"], ["S", "Bone formation and growth", 189, 203, "ossification"], ["G", "Bone notes", 38, 40, "bone"]],
  "Blood and blood cells": [["G", "Blood notes", 40, 41, "blood"], ["S", "Connective tissue classification: blood in context", 123, 125, "blood"]],
  "Skeletal muscle: light microscopy": [["S", "Skeletal muscle", 206, 215, "skeletal muscle"], ["G", "Muscle tissue notes", 42, 50, "muscle"]],
  "Skeletal muscle: ultrastructure and contraction": [["S", "Sarcomere, T tubules and contraction", 211, 219, "sarcomere"], ["G", "Myofibrils, sarcoplasmic reticulum and the sarcomere", 50, 54, "sarcomere"]],
  "Cardiac muscle": [["S", "Cardiac muscle", 220, 223, "cardiac muscle"], ["G", "Cardiac muscle notes", 58, 59, "cardiac"]],
  "Smooth muscle": [["S", "Smooth muscle", 224, 232, "smooth muscle"], ["G", "Smooth muscle notes", 59, 61, "smooth"]],
  "Muscle spindles, tendon organs and clinical muscle histology": [["G", "Muscle tissue overview", 42, 47, "muscle"], ["G", "Neuromuscular junction", 55, 57, "neuromuscular"]],
  "Nervous tissue: neurons and neuroglia": [["S", "Neurons", 266, 271, "neuron"], ["S", "Neuroglia", 272, 281, "neuroglia"], ["G", "Neuron notes", 62, 70, "neuron"]],
  "Nerves, ganglia and synapses": [["S", "Peripheral nerves", 282, 286, "nerve"], ["S", "Ganglia and applied histology", 287, 295, "ganglia"]],
};

/** ANA 203 preview pictures: real micrographs and figures from the class histology notes, saved under /public/hist so they show at once. */
export const HISTO_COVER: Record<string, string> = {
  "Introduction to histology and the four basic tissues": "1", "Epithelial tissue: features and classification": "8", "Simple epithelia": "10",
  "Stratified epithelia and transitional epithelium": "13", "Glandular epithelium": "15", "Cell junctions and surface specialisations": "8",
  "Connective tissue: cells, fibres and ground substance": "22", "Connective tissue proper and adipose tissue": "27", "Cartilage": "36", "Bone": "40",
  "Blood and blood cells": "42", "Skeletal muscle: light microscopy": "43", "Skeletal muscle: ultrastructure and contraction": "51", "Cardiac muscle": "59",
  "Smooth muscle": "60", "Muscle spindles, tendon organs and clinical muscle histology": "56", "Nervous tissue: neurons and neuroglia": "73", "Nerves, ganglia and synapses": "91",
  "Lectures": "1", "Pictures": "27", "Muscle tissue": "43", "Revision": "13",
  "Clinical Level: The cell": "1", "Clinical Level: Epithelium": "15", "Clinical Level: Connective tissue": "36", "Clinical Level: Muscle tissue": "51", "Clinical Level: Nervous tissue": "91",
  "Final Boss: Histology of Basic Tissues": "73",
};

/** Introduction (ANA 201a): pages from Singh, Textbook of Anatomy Vol. I, Chapter 1. PDF page = the book's own contents-list page (checked against the chapter-opening page 63). */
export const INTRO_EXTRACTS: [string, string, number, number, string][] = [
  ["Parts of the upper limb", "Parts of the upper limb", 66, 70, "parts of the upper limb"],
  ["Upper limb and lower limb compared", "Comparison of the upper and lower limbs", 71, 75, "comparison and contrast"],
  ["Nerves, vessels and lymphatics: overview", "Nerves, vessels and lymphatics of the limb: overview", 77, 82, "nerves of the upper limb"],
];
