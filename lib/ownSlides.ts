// Study decks written for the app (PDF and cover in public/own). Each topic holds at least three.
export type OwnDeck = { id: string; module: string; topic: string; title: string; sub: string; sort: number };
export const OWN_DECKS: OwnDeck[] = [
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
 }
];

/** Which lesson titles each deck topic belongs to (matched by words). */
export const OWN_KEY: Record<string, RegExp> = { "Clavicle": /clavicle/i, "Scapula": /scapula/i, "Humerus": /humer/i, "Bones of the forearm and hand": /bones.*(forearm|hand)|(forearm|hand).*bones/i, "Shoulder and pectoral region": /shoulder|pectoral|breast/i, "Introduction": /^(start here|human anatomy|anatomical)/i, "Brachial plexus": /brachial|plexus/i, "Elbow and cubital fossa": /cubital|elbow/i, "Axilla": /axill/i, "Forearm, wrist and hand": /forearm|wrist|hand|carpal/i, "Femoral region": /femoral|thigh|adductor/i, "Vessels of the lower limb": /vessel|artery|arteries|vein|lymph/i };

/** Pages of a class textbook that cover a topic. The reader finds them by searching the book, so no page numbers are stored. */
export const BOOKS: Record<string, { id: string; name: string }[]> = { "ANA 201a": [
  { id: "1Bfw9WEgBVRg7rV7BSsA4a-VPERc2DZWb", name: "Adel Bondok, Upper Limb" },
  { id: "1c6SGrCzuUStTDqfZL-vJFnG7DKpp0ef5", name: "Moore, Clinically Oriented Anatomy" },
  { id: "1Rb_2O52cBpTufwxslORfN_2Yp6rAikeZ", name: "Textbook of Anatomy: Upper Limb and Thorax" },
  { id: "1sh9I1BJHdGMv9B0dSc1Fm4hDUpYhj2sq", name: "Ellis, Clinical Anatomy" },
], "ANA 201b": [
  { id: "1c6SGrCzuUStTDqfZL-vJFnG7DKpp0ef5", name: "Moore, Clinically Oriented Anatomy" },
  { id: "1sh9I1BJHdGMv9B0dSc1Fm4hDUpYhj2sq", name: "Ellis, Clinical Anatomy" },
] };
/** Slides that were never openable and are removed everywhere. */
export const DEAD_TITLE = /^human anatomy:?\s*(an\s+)?introduction/i;
export const BOOK_WORDS: Record<string, string[]> = {
  "Introduction": ["anatomical position", "anatomical planes", "terminology", "median plane"], "Clavicle": ["clavicle", "collar bone"], "Scapula": ["scapula"], "Humerus": ["humerus"],
  "Bones of the forearm and hand": ["radius", "ulna", "bones of the forearm", "metacarpal"], "Shoulder and pectoral region": ["pectoral region", "pectoralis", "rotator cuff", "shoulder"],
  "Brachial plexus": ["brachial plexus"], "Elbow and cubital fossa": ["cubital fossa", "elbow"], "Axilla": ["axilla", "axillary"],
  "Forearm, wrist and hand": ["carpal tunnel", "forearm", "wrist", "flexor retinaculum"],
};
